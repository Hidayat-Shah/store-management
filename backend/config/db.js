import mongoose from "mongoose";

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI);
            console.log("✅ Database Connected");
        }
    } catch (error) {
        console.error("❌ MongoDB Error:", error.message);
    }
};

export default connectDB;


// import mongoose from "mongoose";

// const connectDB = async () => {
//     try {
//         if (mongoose.connection.readyState === 0) {
//             // await mongoose.connect(`${process.env.MONGODB_URI}/quickblog`);

//             await mongoose.connect(`${process.env.MONGODB_URI}/StoreM`);

//             // await mongoose.connect(`${process.env.MONGODB_URI}/StoreM`);

//             console.log("Database Connected");
//         }
//     } catch (error) {
//         console.log("MongoDB Error:", error.message);
//     }
// };

// export default connectDB;