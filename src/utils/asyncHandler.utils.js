
export const asyncHandler = (fn) => async(req, res, next) => {

    try {
        await fn(req, res, next);
    } catch (err) {
        res.status(err.statusCode ||  500).json({
            message: err.message || 'Internal Server Error',
            statusCode: err.statusCode,
            success: false,
        })
    }
}