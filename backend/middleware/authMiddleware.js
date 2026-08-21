module.exports = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ message: 'Harap login terlebih dahulu' });
    }
};
