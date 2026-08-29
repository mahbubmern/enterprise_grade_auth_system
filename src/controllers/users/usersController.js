const profile = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        userId: req.user.id,
        role: req.user.role,
        sessionId: req.user.sessionId,
        roleId: req.user.roleId,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export default profile;
