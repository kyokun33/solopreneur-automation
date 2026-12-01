import { Request, Response } from 'express';
import * as express from 'express';
import { diagnosePurchaseGate } from '../controllers/diagnose.controller';

// Mocking Express Request and Response objects for isolated testing
const mockRequest = (body: any) => ({ body });
const mockResponse = () => {
    let status = 200;
    const res: Partial<Response> = {
        status: jest.fn((s: number) => { status = s; return res }),
        json: jest.fn((data: any) => ({ data }))
    };
    return res as Response;
};

describe('POST /api/v1/purchase/diagnose - Legal Gatekeeper', () => {
    let req: Request;
    let res: Response;
    let next: jest.Mock;

    beforeEach(() => {
        // Mocking dependencies before each test run
        jest.clearAllMocks();
        req = mockRequest({});
        res = mockResponse();
        next = jest.fn();
    });

    test('✅ [SUCCESS] 유효하고 시스템에 등록된 UUID로 트랜잭션 초기화 성공 시 200 OK 반환', async () => {
        // Mock LegalService to simulate success for a known good UUID
        jest.mock('../controllers/legal.service', () => ({
            validateAndInitializeTransaction: jest.fn().mockResolvedValue({ isValid: true, transactionId: 'TX-SUCCESS' })
        }));

        req = mockRequest({ legalConsentUuid: "a1b2c3d4-e5f6-7890-abcd-ef0123456789", userId: "user123", email: "test@example.com" });
        
        await diagnosePurchaseGate(req, res, next);

        // Assertions
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledTimes(1);
        const responseData = (res.json as jest.Mock).mock.calls[0][0];
        expect(responseData.success).toBe(true);
        expect(responseData.data.transactionId).toContain('TX-SUCCESS'); // 트랜잭션 ID가 성공적으로 생성되었는지 확인
    });

    test('❌ [FAILURE] 필수 항목 (UUID) 누락 시 400 Bad Request 반환', async () => {
        req = mockRequest({ legalConsentUuid: undefined, userId: "user123", email: "test@example.com" });
        await diagnosePurchaseGate(req, res, next);

        // Assertions
        expect(res.status).toHaveBeenCalledWith(400);
        const responseData = (res.json as jest.Mock).mock.calls[0][0];
        expect(responseData.error).toBe("Bad Request");
        expect(responseData.code).toBe("MISSING_UUID"); // 명확한 에러 코드를 반환해야 함
    });

    test('🚨 [FAILURE] 존재하지 않거나 유효하지 않은 UUID 제출 시 403 Forbidden 반환 (핵심 게이트 테스트)', async () => {
        // Mock LegalService to simulate failure for an unknown UUID
        jest.mock('../controllers/legal.service', () => ({
            validateAndInitializeTransaction: jest.fn().mockResolvedValue({ isValid: false, transactionId: '' })
        }));

        req = mockRequest({ legalConsentUuid: "ffffffff-eeee-gggg-aaaa-bbbbccccdddd", userId: "user123", email: "test@example.com" });
        await diagnosePurchaseGate(req, res, next);

        // Assertions
        expect(res.status).toHaveBeenCalledWith(403);
        const responseData = (res.json as jest.Mock).mock.calls[0][0];
        expect(responseData.error).toBe("Forbidden - Legal Consent Required"); // 법적 오류 메시지 사용
        expect(responseData.code).toBe("INVALID_LEGAL_CONSENT"); 
    });

    test('⚠️ [FAILURE] UUID 형식 자체가 잘못된 경우 (e.g., too short) 시 403 Forbidden 반환', async () => {
        // Mock LegalService to simulate failure due to invalid format handled by the service layer
        jest.mock('../controllers/legal.service', () => ({
            validateAndInitializeTransaction: jest.fn().mockResolvedValue({ isValid: false, transactionId: '' })
        }));

        req = mockRequest({ legalConsentUuid: "shortuuid", userId: "user123", email: "test@example.com" });
        await diagnosePurchaseGate(req, res, next);

        // Assertions (Validation failure should still result in 403/400 based on design choice, here sticking to 403 for consistency with legal mandate)
        expect(res.status).toHaveBeenCalledWith(403);
    });
});