import LoginHistory from "../models/loginHistorySchema.js";

class loginHistoryRepository {
  // login history create
  async create(data) {
    return LoginHistory.create(data);
  }
}

export default new loginHistoryRepository();
