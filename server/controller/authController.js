import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const connectAndCreateToken = (req, res) => {
  try {
    const { account } = req.body;
    const token = jwt.sign(
      {
        account,
      },
      process.env.secret_key,
      {
        expiresIn: "1h",
      },
    );
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 1 * 60 * 60 * 1000,
    });
    return res
      .status(200)
      .json({ success: true, message: "Token created successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
};

export const destroyToken = (req, res) => {
  try {
    console.log("cookies delete");
    res.clearCookie("token");
    res.status(200).json({ message: "Logout" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
};
