require("dotenv").config();

const bcrypt = require("bcryptjs");

const connectDB = require("./src/config/db");
const User = require("./src/models/User");

const createOrResetAdmin = async () => {
  try {
    await connectDB();

    const email = "admin@bookstore.com";
    const password = "admin123";

    const hashedPassword =
      await bcrypt.hash(password, 10);

    let admin = await User.findOne({
      email
    });

    if (admin) {
      admin.password = hashedPassword;
      admin.role = "admin";
      admin.name = "Bookstore Admin";

      await admin.save();

      console.log(
        "Admin password reset successfully"
      );
    } else {
      admin = await User.create({
        name: "Bookstore Admin",
        email,
        password: hashedPassword,
        role: "admin"
      });

      console.log(
        "Admin created successfully"
      );
    }

    console.log("");
    console.log(
      "Email: admin@bookstore.com"
    );
    console.log(
      "Password: admin123"
    );

    process.exit(0);

  } catch (error) {
    console.error(
      "Admin setup failed:"
    );

    console.error(error);

    process.exit(1);
  }
};

createOrResetAdmin();