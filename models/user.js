const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const passportLocalMongoose = require("passport-local-mongoose").default;



const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
});

// plugin adds username, hash, salt, authenticate(), register() etc.
userSchema.plugin(passportLocalMongoose);    // connect passport to mongodatabase

module.exports = mongoose.model("User", userSchema);