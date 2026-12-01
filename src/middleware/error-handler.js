/**
 * @module error-handler
 * @description 모든 API 라우트에 적용되는 핵심 에러 핸들링 미들웨어.
 * 4xx, 5xx와 같은 시스템 오류 발생 시, 일반적인 에러 페이지로 떨어지는 것을 방지하고,
 * 강제로 'Disclaimer Gate' 경로로 리다이렉트하여 법적 동의를 확보합니다. [근거: CEO 지시]
 */

const DISCLAMER_REDIRECT_PATH = "/disclaimer-gate";

/**
 * Universal Error Handler Middleware.
 * @param {Error} err - 발생한 에러 객체.
 * @param {Object} req - 요청 객체.
 * @param {Object} res - 응답 객체.
 * @param {Function} next - 다음 미들웨어로 이동시키는 함수.
 */
const errorHandlerMiddleware = (err, req, res, next) => {
    console.error(`[${new Date().toISOString()}] ${req.method} Error Caught:`, err);

    let statusCode;
    let errorMessage;

    // 1. HTTP 상태 코드 결정 및 표준화
    if (err.name === 'CustomApiError') {
        statusCode = err.status || 500;
        errorMessage = err.message || "처리 중 알 수 없는 오류가 발생했습니다.";
    } else if (statusCode >= 400 && statusCode < 500) {
        // 클라이언트 측 에러 (Bad Request, Unauthorized 등)
        statusCode = 400; // 일단 통일된 코드 사용
        errorMessage = "요청 데이터에 문제가 있거나 권한이 부족합니다. 반드시 법적 책임 고지 게이트를 거쳐주세요.";
    } else if (statusCode >= 500) {
        // 서버 측 에러 (Internal Server Error 등) - 가장 위험함!
        statusCode = 503; // Service Unavailable로 처리하여 재시도 유도
        errorMessage = "시스템 오류가 발생했습니다. 안정성을 위해 필수 법적 검토 단계(Disclaimer Gate)를 거쳐주세요.";
    } else {
        // 기타 예상치 못한 에러
        statusCode = 500;
        errorMessage = "서버 내부 문제로 인해 서비스를 이용할 수 없습니다.";
    }

    const responsePayload = {
        success: false,
        message: errorMessage,
        code: statusCode, // 실제 HTTP 상태 코드를 클라이언트에 알려주기 위해 사용
        redirectPath: DISCLAMER_REDIRECT_PATH, // 강제 리다이렉트 경로 명시
        legalRequired: true // 게이트가 필요함을 명확히 전달
    };

    // 2. 응답 로직 실행 (리다이렉트 유도)
    res.status(statusCode).json({
        error: responsePayload,
        httpStatus: statusCode
    });

    // 참고: 실제 Express/Koa 환경에서는 res.redirect(DISCLAMER_REDIRECT_PATH)를 사용할 수 있지만,
    // API Gateway 레벨에서 JSON을 반환하고 클라이언트가 이를 해석하여 리다이렉트하는 구조가 더 안전합니다.
};

module.exports = { errorHandlerMiddleware, DISCLAMER_REDIRECT_PATH };