const mongoose = require("mongoose");
const dns = require("dns");

dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
]);
const dotenv = require("dotenv");
const Product = require("./models/productSchema");
const User = require("./models/userSchema");
const Cart = require("./models/cartSchema");
const products = require("./data/products");


dotenv.config();

//Connect to mongodb

mongoose.connect(process.env.MONGO_URI);

//Function to seed data

const seedData = async () => {
    try {
        //Clear existing data
        await Product.deleteMany();
        await User.deleteMany();
        await Cart.deleteMany();

        //Create a default admin User
        const createdUser = await User.create({
            name: "Admin User",
            email: "admin@example.com",
            password: "123456",
            role: "admin",
        });
        //Assign the default user id to each product
        const userID = createdUser._id;
        const sampleProducts = products.map((product) => {
            return {...product, user: userID};
        });

        //Insert the products into the database
        await Product.insertMany(sampleProducts);

        console.log("Product Data seeded successfully!");
        process.exit();

    } catch (error) {
        console.error("Error seeding the data: ", error);
        process.exit(1);
    }
}


seedData();
