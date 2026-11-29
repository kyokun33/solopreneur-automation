import React from 'react';
import AntiLossFunnelPage from '../components/AntiLossFunnelPage';

const HomePage: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            {/* 실제 웹사이트의 헤더, 네비게이션 등을 여기에 추가할 수 있습니다 */}
            <AntiLossFunnelPage /> 
        </div>
    );
};

export default HomePage;