const Product = require('../models/product');

// Get all products
const getProducts = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 10 } = req.query;

        const query = {};

        if (category) {
            query.category = category;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const products = await Product.find(query)
            .limit(parseInt(limit))
            .skip(skip)
            .sort({ createdAt: -1 });

        const total = await Product.countDocuments(query);

        res.status(200).send({
            success: true,
            message: "Products retrieved successfully",
            data: {
                products,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / parseInt(limit)),
                    totalProducts: total,
                    limit: parseInt(limit)
                }
            }
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error fetching products",
            error: error.message,
        });
    }
};

const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).send({
                success: false,
                message: "Product ID is required",
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).send({
                success: false,
                message: "Product not found",
            });
        }

        res.status(200).send({
            success: true,
            message: "Product retrieved successfully",
            data: product,
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error fetching product",
            error: error.message,
        });
    }
};

// Create 
const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock, category, image } = req.body;


        if (!name || !price) {
            return res.status(400).send({
                success: false,
                message: "Please provide required fields (name, price)",
            });
        }

        const product = await Product.create({
            name,
            description: description || "",
            price,
            stock: stock || 0,
            category: category || "General",
            image: image || ""
        });

        res.status(201).send({
            success: true,
            message: "Product created successfully",
            data: product,
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error creating product",
            error: error.message,
        });
    }
};


const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, stock, category, image } = req.body;

        if (!id) {
            return res.status(400).send({
                success: false,
                message: "Product ID is required",
            });
        }


        const existingProduct = await Product.findById(id);
        if (!existingProduct) {
            return res.status(404).send({
                success: false,
                message: "Product not found",
            });
        }


        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = price;
        if (stock !== undefined) updateData.stock = stock;
        if (category !== undefined) updateData.category = category;
        if (image !== undefined) updateData.image = image;

        const product = await Product.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).send({
            success: true,
            message: "Product updated successfully",
            data: product,
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: "Error updating product",
            error: error.message,
        });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
};

