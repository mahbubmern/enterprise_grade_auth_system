import User from "../models/userSchema.js";

class UserRepository {
  // search user by email no password
  async findByEmail(email) {
    return User.findOne({
      email: email.toLowerCase(),
    }).populate("role");
  }

  // search user by email with password

  async findByEmailWithPassword(email) {
    return User.findOne({
      email: email.toLowerCase(),
    })
      .select("+password")
      .populate("role");
  }

  //  search user by ObjectId

  async findById(userId) {
    return User.findById(userId)
      .select("_id firstName lastName email role status isEmailVerified")
      .lean();
  }

  //  user create

  async create(userData, session = null) {
    const options = session ? { session } : {};

    const [user] = await User.create([userData], options);

    return user;
  }

  // lock user account

  async lockAccount(userId, lockUntil) {
    return User.findByIdAndUpdate(
      userId,
      {
        $set: {
          lockUntil,
        },
      },
      {
        new: true,
      },
    );
  }

  // reset login Attemps

  async resetLoginAttempts(userId) {
    return User.findByIdAndUpdate(
      userId,
      {
        $set: {
          failedLoginAttempts: 0,
          lockUntil: null,
        },
      },
      {
        new: true,
      },
    );
  }

  // update last login after successful login

  async updateLastLogin(userId, lastLogin) {
    return User.findByIdAndUpdate(
      userId,
      {
        $set: {
          lastLogin,
        },
      },
      {
        new: true,
      },
    );
  }

  // record failed login for the prevention of concurrent login request (race condition)
  async recordFailedLogin(userId, maxAttempts = 5, lockMinutes = 15) {
    const now = new Date();

    const lockUntil = new Date(now.getTime() + lockMinutes * 60 * 1000);

    return User.findOneAndUpdate(
      {
        _id: userId,
        $or: [
          {
            failedLoginAttempts: {
              $lt: maxAttempts,
            },
          },
          {
            failedLoginAttempts: {
              $exists: false,
            },
          },
        ],
      },
      [
        {
          $set: {
            failedLoginAttempts: {
              $add: [
                {
                  ifNull: ["$failedLoginAttempts", 0],
                },
                1,
              ],
            },
          },
        },
        {
          $set: {
            lockUntil: {
              $cond: [
                {
                  $gte: ["$failedLoginAttempts", maxAttempts],
                },
                lockUntil,
                "$lockUntil",
              ],
            },
          },
        },
      ],
      {
        new: true,
      },
    );
  }
}

export default new UserRepository();
