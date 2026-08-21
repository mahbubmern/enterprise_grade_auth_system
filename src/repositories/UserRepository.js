import User from "../models/userSchema.js";

class UserRepository {
 async findByEmail(email) {
   return User.findOne({
     email: email.toLowerCase(),
   });
 }

 async findByEmailWithPassword(email) {
   return User.findOne({
     email: email.toLowerCase(),
   }).select("+password");
 }

 async findById(userId) {
   return User.findById(userId);
 }

 async create(userData, session = null) {
   const options = session ? { session } : {};

   const [user] = await User.create([userData], options);

   return user;
 }
}

export default new UserRepository();
