export const getClientInfo = (req) => {
  return {
    ipAddress: req.ip,
    userAgent: req.get("user-agent") || "unknown",
  };
};

export const parseUserAgent = (userAgent) => {
  return {
    device: "web",
    browser: "unknown",
    operatingSystem: "unknown",
  };
};
