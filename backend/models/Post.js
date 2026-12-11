const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  text: { type: String, trim: true, maxlength: 3000 },
  imageUrl: { type: String, default: "" },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  reportCount: { type: Number, default: 0 },
  hidden: { type: Boolean, default: false }
}, { timestamps: true });

postSchema.pre("validate", function(next) {
  if (!this.text && !this.imageUrl) next(new Error("Post needs text or an image"));
  else next();
});

module.exports = mongoose.model("Post", postSchema);
