const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {

  const authHeader = req.headers["authorization"];

  if (!authHeader) {
    return res.status(401).json({ message: "Token no proporcionado" });
  }

  const token = authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Token mal formado" });
  }

  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET.trim());

    req.user = decoded; 

    next();

  } catch (error) {
    //Pal debug
    console.log("ERROR DE VALIDACIÓN JWT:", error.message);
    return res.status(403).json({ message: "Token inválido o expirado" });
  }
};

module.exports = verifyToken;