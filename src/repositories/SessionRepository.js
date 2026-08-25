import Session from "../models/sessionSchema.js";

class SessionRepository {
  // session create
  async create(data) {
    return Session.create(data);
  }

  //   find the specific session using sessionId
  async findById(sessionId) {
    return Session.findById(sessionId);
  }

  //   session revoke and update

  async revoke(sessionId) {
    return Session.findByIdAndUpdate(
      sessionId,
      {
        $set: {
          revokedAt: new Date(),
        },
      },
      {
        new: true,
      },
    );
  }
}

export default new SessionRepository();
