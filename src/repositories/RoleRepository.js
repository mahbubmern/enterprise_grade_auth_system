import Role from "../models/Role.js";

class RoleRepository {
 async findByName(name) {
   return Role.findOne({
     name: name.toLowerCase(),
     isActive: true,
   });
 }
}

export default new RoleRepository();
