import mongoose from "mongoose";
import {
  deleteCloudinaryImages,
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "../config/cloudinary.js";
import { MAX_IMAGES_PER_ITEM } from "../middleware/uploadMiddleware.js";
import Item, { ITEM_CATEGORIES } from "../models/Item.js";

const OWNER_PUBLIC_FIELDS = "name profileImage location role createdAt";

/**
 * Parse location from multipart form fields or JSON body safely.
 */
const parseLocationInput = (body) => {
  let rawLocation = body.location;

  if (typeof rawLocation === "string") {
    try {
      rawLocation = JSON.parse(rawLocation);
    } catch {
      rawLocation = { city: rawLocation.trim(), area: "" };
    }
  }

  const city = (
    rawLocation?.city ??
    body["location[city]"] ??
    body.city ??
    ""
  )
    .toString()
    .trim();

  const area = (
    rawLocation?.area ??
    body["location[area]"] ??
    body.area ??
    ""
  )
    .toString()
    .trim();

  return {
    city,
    area,
    coordinates: {
      lat:
        typeof rawLocation?.coordinates?.lat === "number"
          ? rawLocation.coordinates.lat
          : null,
      lng:
        typeof rawLocation?.coordinates?.lng === "number"
          ? rawLocation.coordinates.lng
          : null,
    },
  };
};

const parseBoolean = (value, fallback = true) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value.toLowerCase() === "true") return true;
    if (value.toLowerCase() === "false") return false;
  }
  return fallback;
};

const validateItemPayload = (body) => {
  const title = (body.title || "").toString().trim();
  const description = (body.description || "").toString().trim();
  const category = (body.category || "").toString().trim();
  const pricingType = (body.pricingType || "").toString().trim().toUpperCase();
  const rawPrice = Number(body.pricePerDay ?? 0);
  const location = parseLocationInput(body);
  const availability = parseBoolean(body.availability, true);

  if (title.length < 3 || title.length > 120) {
    return { error: "Item title must be between 3 and 120 characters." };
  }
  if (description.length < 10 || description.length > 2000) {
    return { error: "Description must be between 10 and 2000 characters." };
  }
  if (!ITEM_CATEGORIES.includes(category)) {
    return { error: "Please select a valid item category." };
  }
  if (!["FREE", "PAID"].includes(pricingType)) {
    return { error: "Pricing type must be either FREE or PAID." };
  }
  if (pricingType === "PAID" && (!Number.isFinite(rawPrice) || rawPrice <= 0)) {
    return { error: "Paid items must have a valid daily price greater than 0." };
  }
  if (!location.city) {
    return { error: "City is required in item location." };
  }

  return {
    data: {
      title,
      description,
      category,
      pricingType,
      pricePerDay: pricingType === "FREE" ? 0 : Math.round(rawPrice * 100) / 100,
      location,
      availability,
      status: availability ? "active" : "unavailable",
    },
  };
};

/**
 * @desc    Create a new item listing with uploaded images
 * @route   POST /api/items
 * @access  Private
 */
export const createItem = async (req, res, next) => {
  let uploadedImages = [];

  try {
    const files = req.files || [];
    if (files.length < 1) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least 1 product image (JPG, PNG, or WEBP).",
      });
    }

    if (files.length > MAX_IMAGES_PER_ITEM) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_IMAGES_PER_ITEM} images allowed per item.`,
      });
    }

    const { error, data } = validateItemPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    if (!isCloudinaryConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          "Cloudinary image storage is not configured on the server yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to needshare/server/.env.",
      });
    }

    uploadedImages = await Promise.all(
      files.map((file) => uploadBufferToCloudinary(file.buffer, file.originalname))
    );

    const item = await Item.create({
      ...data,
      images: uploadedImages.map((img) => img.url),
      imagePublicIds: uploadedImages.map((img) => img.publicId),
      owner: req.user._id,
    });

    await item.populate("owner", OWNER_PUBLIC_FIELDS);

    const sanitizedItem = item.toObject();
    delete sanitizedItem.imagePublicIds;

    return res.status(201).json({
      success: true,
      message: "Item listed successfully.",
      item: sanitizedItem,
    });
  } catch (err) {
    if (uploadedImages.length > 0) {
      await deleteCloudinaryImages(uploadedImages.map((img) => img.publicId));
    }
    next(err);
  }
};

/**
 * @desc    Retrieve marketplace items with search, filters, and sorting
 * @route   GET /api/items
 * @access  Public
 */
export const getItems = async (req, res, next) => {
  try {
    const {
      search = "",
      category = "",
      location = "",
      pricingType = "",
      availability = "",
      sort = "newest",
      owner = "",
      page = 1,
      limit = 24,
    } = req.query;

    const query = { status: { $ne: "archived" } };

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [
        { title: regex },
        { description: regex },
        { category: regex },
        { "location.city": regex },
        { "location.area": regex },
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (location.trim()) {
      const locRegex = new RegExp(
        location.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );
      query.$and = query.$and || [];
      query.$and.push({
        $or: [{ "location.city": locRegex }, { "location.area": locRegex }],
      });
    }

    if (pricingType && ["FREE", "PAID"].includes(pricingType.toUpperCase())) {
      query.pricingType = pricingType.toUpperCase();
    }

    if (availability === "true") {
      query.availability = true;
    } else if (availability === "false") {
      query.availability = false;
    }

    if (owner && mongoose.Types.ObjectId.isValid(owner)) {
      query.owner = owner;
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") {
      sortOption = { pricePerDay: 1, createdAt: -1 };
    } else if (sort === "price_desc") {
      sortOption = { pricePerDay: -1, createdAt: -1 };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(48, Math.max(1, Number(limit) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Item.find(query)
        .populate("owner", OWNER_PUBLIC_FIELDS)
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
      Item.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get items owned by the currently authenticated user
 * @route   GET /api/items/my
 * @access  Private
 */
export const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ owner: req.user._id })
      .populate("owner", OWNER_PUBLIC_FIELDS)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      items,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single item details by ID
 * @route   GET /api/items/:id
 * @access  Public
 */
export const getItemById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const item = await Item.findById(req.params.id).populate(
      "owner",
      OWNER_PUBLIC_FIELDS
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item listing not found.",
      });
    }

    return res.status(200).json({
      success: true,
      item,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update an existing item listing (owner or admin only)
 * @route   PUT /api/items/:id
 * @access  Private
 */
export const updateItem = async (req, res, next) => {
  let newlyUploaded = [];

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const item = await Item.findById(req.params.id).select("+imagePublicIds");
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item listing not found.",
      });
    }

    const isOwner = item.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this listing.",
      });
    }

    const { error, data } = validateItemPayload(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    // Parse kept existing image URLs
    let keptImages = item.images;
    if (req.body.existingImages !== undefined) {
      try {
        const parsed =
          typeof req.body.existingImages === "string"
            ? JSON.parse(req.body.existingImages)
            : req.body.existingImages;
        keptImages = Array.isArray(parsed)
          ? [...new Set(parsed.filter((url) => item.images.includes(url)))]
          : [];
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid existingImages format.",
        });
      }
    }

    const newFiles = req.files || [];
    const totalImagesCount = keptImages.length + newFiles.length;

    if (totalImagesCount < 1) {
      return res.status(400).json({
        success: false,
        message: "An item must keep or upload at least 1 product image.",
      });
    }

    if (totalImagesCount > MAX_IMAGES_PER_ITEM) {
      return res.status(400).json({
        success: false,
        message: `Maximum ${MAX_IMAGES_PER_ITEM} images allowed per item.`,
      });
    }

    if (newFiles.length > 0) {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          success: false,
          message:
            "Cloudinary image storage is not configured on the server yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to needshare/server/.env.",
        });
      }

      newlyUploaded = await Promise.all(
        newFiles.map((file) => uploadBufferToCloudinary(file.buffer, file.originalname))
      );
    }

    // Map existing URLs to their Cloudinary public IDs and track removals
    const existingPublicIdMap = new Map();
    const removedPublicIds = [];
    const keptSet = new Set(keptImages);

    item.images.forEach((url, idx) => {
      const pid = item.imagePublicIds?.[idx];
      if (keptSet.has(url)) {
        if (pid) existingPublicIdMap.set(url, pid);
      } else if (pid) {
        removedPublicIds.push(pid);
      }
    });

    let orderedImages = [...keptImages, ...newlyUploaded.map((img) => img.url)];
    let orderedPublicIds = [
      ...keptImages.map((url) => existingPublicIdMap.get(url)).filter(Boolean),
      ...newlyUploaded.map((img) => img.publicId),
    ];

    if (req.body.imageOrder !== undefined) {
      try {
        const parsedOrder =
          typeof req.body.imageOrder === "string"
            ? JSON.parse(req.body.imageOrder)
            : req.body.imageOrder;

        if (Array.isArray(parsedOrder) && parsedOrder.length === totalImagesCount) {
          const nextImgs = [];
          const nextPids = [];
          const usedExisting = new Set();
          const usedNew = new Set();

          for (const slot of parsedOrder) {
            if (
              slot?.type === "existing" &&
              typeof slot.url === "string" &&
              keptSet.has(slot.url) &&
              !usedExisting.has(slot.url)
            ) {
              usedExisting.add(slot.url);
              nextImgs.push(slot.url);
              const pid = existingPublicIdMap.get(slot.url);
              if (pid) nextPids.push(pid);
            } else if (
              slot?.type === "new" &&
              Number.isInteger(slot.index) &&
              slot.index >= 0 &&
              slot.index < newlyUploaded.length &&
              !usedNew.has(slot.index)
            ) {
              usedNew.add(slot.index);
              nextImgs.push(newlyUploaded[slot.index].url);
              nextPids.push(newlyUploaded[slot.index].publicId);
            }
          }

          if (
            nextImgs.length === totalImagesCount &&
            usedExisting.size === keptSet.size &&
            usedNew.size === newlyUploaded.length
          ) {
            orderedImages = nextImgs;
            orderedPublicIds = nextPids;
          }
        }
      } catch {
        // Fallback to default order if imageOrder cannot be parsed
      }
    }

    item.title = data.title;
    item.description = data.description;
    item.category = data.category;
    item.pricingType = data.pricingType;
    item.pricePerDay = data.pricePerDay;
    item.location = data.location;
    item.availability = data.availability;
    item.status = data.status;
    item.images = orderedImages;
    item.imagePublicIds = orderedPublicIds;

    await item.save();
    await item.populate("owner", OWNER_PUBLIC_FIELDS);

    if (removedPublicIds.length > 0) {
      await deleteCloudinaryImages(removedPublicIds);
    }

    const sanitizedItem = item.toObject();
    delete sanitizedItem.imagePublicIds;

    return res.status(200).json({
      success: true,
      message: "Item listing updated successfully.",
      item: sanitizedItem,
    });
  } catch (err) {
    if (newlyUploaded.length > 0) {
      await deleteCloudinaryImages(newlyUploaded.map((img) => img.publicId));
    }
    next(err);
  }
};

/**
 * @desc    Delete an item listing and its Cloudinary images (owner or admin only)
 * @route   DELETE /api/items/:id
 * @access  Private
 */
export const deleteItem = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID.",
      });
    }

    const item = await Item.findById(req.params.id).select("+imagePublicIds");
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item listing not found.",
      });
    }

    const isOwner = item.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this listing.",
      });
    }

    const publicIds = item.imagePublicIds || [];
    await item.deleteOne();
    await deleteCloudinaryImages(publicIds);

    return res.status(200).json({
      success: true,
      message: "Item listing deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
};
