const express = require("express");
const mongoose = require("mongoose");

const Message = require("../models/Message");
const User = require("../models/User");
const authenticate = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);

// Get messages between two users
router.get("/messages/:userId", async (req, res) => {
  try {
    const otherId = req.params.userId;

    if (!mongoose.isValidObjectId(otherId)) {
      return res.status(400).json({
        message: "Invalid user",
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: req.userId, receiver: otherId },
        { sender: otherId, receiver: req.userId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch {
    res.status(500).json({
      message: "Could not load messages",
    });
  }
});

// Send a message
router.post("/messages", async (req, res) => {
  try {
    const { receiver, text } = req.body;

    if (
      !mongoose.isValidObjectId(receiver) ||
      typeof text !== "string" ||
      !text.trim() ||
      text.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Invalid message",
      });
    }

    if (String(receiver) === String(req.userId)) {
      return res.status(400).json({
        message: "You cannot message yourself",
      });
    }

    const user = await User.findById(receiver);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const message = await Message.create({
      sender: req.userId,
      receiver,
      text: text.trim(),
    });

    const io = req.app.get("io");

    if (io) {
      io.to(String(receiver))
        .to(String(req.userId))
        .emit("new-message", message);
    }

    res.status(201).json(message);
  } catch {
    res.status(500).json({
      message: "Could not send message",
    });
  }
});

// Get conversations for the Chat page
// Get conversations for the Chat page
router.get("/conversations", async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.userId },
        { receiver: req.userId },
      ],
    }).sort({ createdAt: -1 });

    const seen = new Set();
    const conversations = [];

    for (const message of messages) {
      const otherId =
        String(message.sender) === String(req.userId)
          ? String(message.receiver)
          : String(message.sender);

      if (seen.has(otherId)) continue;
      seen.add(otherId);

      const user = await User.findById(otherId)
        .select("fullName profileImage");

      if (user) {
        conversations.push({
          userId: user._id,
          name: user.fullName,
          profileImage: user.profileImage || "",
          lastMessage: message.text,
          createdAt: message.createdAt,
        });
      }
    }

    res.json(conversations);
  } catch (error) {
    console.error("Get conversations error:", error);

    res.status(500).json({
      message: "Could not load conversations",
    });
  }
});

module.exports = router;