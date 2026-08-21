import Role from "../models/roleSchema.js";

class RoleRepository {
 async findByName(name) {
   return Role.findOne({
     name: name.toLowerCase(),
   });
 }
}

export default new RoleRepository();
