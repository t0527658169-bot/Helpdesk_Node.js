// מטפל שגיאות מרכזי — מחזיר JSON אחיד לכל שגיאה (ללא שגיאות ברירת מחדל של Express)
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  const code = err.statusCode || 500;
  res.status(code).json({
    success: false,
    message: err.message || 'שגיאת שרת פנימית'
  });
};

module.exports = errorHandler;
