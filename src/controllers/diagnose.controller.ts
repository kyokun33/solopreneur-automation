/**
 * @fileoverview $49 Mini-Diagnostic Report$ 구매 플로우의 법적 동의 Gatekeeper 역할 담당 컨트롤러.
 * 핵심 로직: 사용자가 제출한 legalConsentUuid가 유효하고 시스템에 기록된 트랜잭션인지 강제 검증합니다.
 */

import { Request, Response, NextFunction } from 'express';
import { PurchaseAttemptBody } from '../types/purchase.types'; 
// 가상의 서비스 레이어 호출 (실제 DB 로직을 담당)
import * as LegalService from './legal.service';

/**
 * @description [Endpoint: POST /api/v1/purchase/diagnose]
 * 법적 동의 UUID를 검증하고 트랜잭션 초기화를 시도하는 핵심 API 엔드포인트입니다.
 * 이 게이트는 클라이언트 우회 불가하도록 서버 측에서 강제되어야 합니다.
 */
export const diagnosePurchaseGate = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const body = req.body as PurchaseAttemptBody;

        // 1. 입력값 유효성 검사 (Input Validation)
        if (!body || !body.legalConsentUuid || typeof body.legalConsentUuid !== 'string') {
            return res.status(400).json({
                success: false,
                error: "Bad Request",
                message: "필수 항목 [legalConsentUuid]가 누락되었거나 유효하지 않은 형식입니다.",
                code: "MISSING_UUID"
            });
        }

        // 2. 법적 동의 검증 (Core Gate Logic)
        const { isValid, transactionId } = await LegalService.validateAndInitializeTransaction(body.legalConsentUuid, body.userId);

        if (!isValid) {
            console.error(`[GATE FAIL] UUID ${body.legalConsentUuid}에 대한 트랜잭션 유효성 검증 실패.`);
            return res.status(403).json({
                success: false,
                error: "Forbidden - Legal Consent Required",
                message: `제공된 법적 동의 ID (${body.legalConsentUuid})가 시스템에 등록되지 않았거나 만료되었습니다. 구매를 진행하려면 유효한 법적 고지(Disclaimer Gate) 과정을 다시 거쳐야 합니다.`,
                code: "INVALID_LEGAL_CONSENT"
            });
        }

        // 3. 트랜잭션 성공 및 다음 단계 진입 (Success Path)
        return res.status(200).json({
            success: true,
            message: `법적 동의 UUID ${body.legalConsentUuid}를 기반으로 트랜잭션 ID (${transactionId})가 정상적으로 생성되었습니다. 이제 결제 게이트웨이로 이동할 수 있습니다.`,
            data: { 
                transactionId: transactionId, 
                nextStepUrl: '/api/v1/payment/process' // 다음 PG 연동 엔드포인트
            }
        });

    } catch (error) {
        console.error("Purchase Gate Error:", error);
        // 예측하지 못한 시스템 오류는 서버 내부 문제로 간주하고 500 반환
        res.status(500).json({ success: false, error: "Internal Server Error", message: "서버 측에서 트랜잭션 초기화에 실패했습니다." });
    }
};

// 참고: 이 코드는 Express/NestJS 환경을 가정하고 작성되었으며, 실제 프로젝트 구조에 맞게 조정 필요합니다.