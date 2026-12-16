const express = require("express");
const Cart = require("../models/cartSchema");
const Product = require("../models/productSchema");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

//Helper function to get a cart by user Id or guest

const getCart = async (userId, guestId) => {
  if (userId) {
    return await Cart.findOne({ user: userId });
  } else if (guestId) {
    return await Cart.findOne({ guestId });
  }
  return null;
};

// @route POST /api/cart
// @desc Add a product to Cart for guest or logged in user
// @access Public

router.post("/", async (req, res) => {
  const { productId, quantity = 1, size, color, guestId, userId } = req.body;

  try {
    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Find existing cart
    let cart = await getCart(userId, guestId);

    if (cart) {
      const productIndex = cart.products.findIndex(
        (p) =>
          p.productId.toString() === productId &&
          p.size === size &&
          p.color === color,
      );

      if (productIndex > -1) {
        cart.products[productIndex].quantity += quantity;
      } else {
        cart.products.push({
          productId,
          name: product.name,
          image: product.images[0].url,
          price: product.price,
          size,
          color,
          quantity,
        });
      }

      // Recalculate total price
      cart.totalPrice = cart.products.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
      );

      await cart.save();

      return res.status(200).json(cart);
    }

    // Create new cart
    const newCart = await Cart.create({
      user: userId ? userId : undefined,
      guestId: guestId ? guestId : "guest_" + Date.now(),
      products: [
        {
          productId,
          name: product.name,
          image: product.images[0].url,
          price: product.price,
          size,
          color,
          quantity,
        },
      ],
      totalPrice: product.price * quantity,
    });

    return res.status(201).json(newCart);
  } catch (error) {
    console.error("Cart Error:", error);

    return res.status(500).json({
      message: "Cart Server Error",
      error: error.message,
    });
  }
});

// @route PUT /api/cart
// @desc Update product quantity in the cart for guest and logged-in user
// @access Public

router.put("/", async (req, res) => {
  const {
  productId,
  size,
  color,
  guestId,
  userId,
  quantity: requestedQuantity
} = req.body || {};

const quantity = Number(requestedQuantity ?? 1);

  try {
    if (!productId) {
      return res.status(400).json({
        message: "Product ID is required",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({
        message: "Quantity must be a non-negative integer",
      });
    }

    let cart = await getCart(userId, guestId);

    if (!cart) {
      return res.status(404).json({
        message: "Cart not found",
      });
    }

    const productIndex = cart.products.findIndex(
      (p) =>
        p.productId.toString() === productId &&
        p.size === size &&
        p.color === color
    );

    if (productIndex === -1) {
      return res.status(404).json({
        message: "Product not found in cart",
      });
    }

    if (quantity > 0) {
      cart.products[productIndex].quantity = quantity;
    } else {
      cart.products.splice(productIndex, 1);
    }

    cart.totalPrice = cart.products.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0
    );

    await cart.save();

    return res.status(200).json(cart);

  } catch (error) {
    console.error("Update Cart Error:", error);

    return res.status(500).json({
      message: "Server Error",
    });
  }
});

// @route DELETE /api/cart
// @desc Delete product from the cart for guest and logged-in user
// @access Public

router.delete("/", async (req, res) => {
    const { productId, size, color, guestId, userId } = req.body;
    try {
        let cart = await getCart(userId, guestId);

        if(!cart) return res.status(404).json({message: "Cart not found"});

        const productIndex = cart.products.findIndex(
            (p) => p.productId.toString() === productId && p.size === size && p.color === color
        );

        if(productIndex > -1){
            cart.products.splice(productIndex, 1);
            cart.totalPrice = cart.products.reduce(
                (acc, item) => acc + item.price * item.quantity,
                0
            );
            await cart.save();
            return res.status(200).json(cart);
        }else{
            return res.status(404).json({message: "Product not found in cart"})
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({message: "Server Error"});
    }

});

// @route GET /api/cart
// @desc Get product in the cart of guest and logged-in user
// @access Public
router.get("/", async (req, res) => {
    const {userId, guestId} = req.query;

    try {
        const cart = await getCart(userId, guestId);
        if(cart){
            res.json(cart);
        }else{
            res.status(404).json({message: "Cart not found"});
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Server Error"});
    }
});

// @route POST /api/cart/merge
// @desc Merge guest cart into user cart on login
// @access Private

router.post("/merge", protect, async (req, res) => {
    const {guestId} = req.body;
    try {
        const guestCart = await Cart.findOne({guestId});
        const userCart = await Cart.findOne({user: req.user._id});

        if(guestCart){
            if(guestCart.products.length === 0){
                return res.status(400).json({message: "Guest cart is empty"});
            }
            if(userCart){
                guestCart.products.forEach((guestItem) => {
                    const productIndex = userCart.products.findIndex((item) => 
                       item.productId.toString() === guestItem.productId.toString() && item.size === guestItem.size && item.color === guestItem.color
                    );
                    if(productIndex > -1){
                        //If the items exists in the user cart, update the quantity
                        userCart.products[productIndex].quantity += guestItem.quantity;
                    }else{
                        //Otherwise, add the guest item to the cart
                        userCart.products.push(guestItem);
                    }
                });
                userCart.totalPrice = userCart.products.reduce((acc, item) => acc + item.price * item.quantity, 0);
                await userCart.save();

                //Remove the guest cart after merging
                try {
                    await Cart.findOneAndDelete({guestId});
                } catch (error) {
                    console.error("Error Detecting in guest cart",error);
                }
                res.status(200).json(userCart)

            }else{
                //If the user has no existing cart, assign the guest cart to the user
                guestCart.user = req.user._id;
                guestCart.guestId = undefined;
                await guestCart.save();
                res.status(200).json(guestCart);
            }
        }else{
            if(userCart){
                //Guess cart has already been merged, return user cart
                return res.status(200).json(userCart);
            }
            res.status(404).json({message: "Guess cart not found"});
        }


    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Server error"});
    }
});



module.exports = router;