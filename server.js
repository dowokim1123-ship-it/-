const express = require('express');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// [초기화 데이터] 모든 팀이 0점부터 시작하도록 변경
const initialTeamsData = [
    { name: '대한민국', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '멕시코', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '체코', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '남아공', pts: 0, gf: 0, ga: 0, gd: 0 }
];

// 현재 렌더링될 데이터 (서버 메모리에 임시 저장)
let currentTeamsData = JSON.parse(JSON.stringify(initialTeamsData));

app.get('/', (req, res) => {
    // 처음 접속할 때는 기본 데이터(0점) 렌더링
    res.render('index', { teams: currentTeamsData });
});

// 승부차기 게임 페이지 라우터
app.get('/game', (req, res) => {
    res.render('game'); 
});

// 6경기 모든 스코어 예측 처리 라우터
app.post('/predict', (req, res) => {
    
    // 1. 계산을 위해 완전 깨끗한 0점 상태의 팀 리스트를 새로 만듭니다.
    let simTeams = JSON.parse(JSON.stringify(initialTeamsData));
    
    let teamKR = simTeams.find(t => t.name === '대한민국');
    let teamMX = simTeams.find(t => t.name === '멕시코');
    let teamCZ = simTeams.find(t => t.name === '체코');
    let teamSA = simTeams.find(t => t.name === '남아공');

    // 경기 계산을 쉽게 해주는 헬퍼 함수
    function playMatch(teamA, teamB, scoreA, scoreB) {
        let sA = parseInt(scoreA) || 0;
        let sB = parseInt(scoreB) || 0;
        
        // 득점, 실점 누적
        teamA.gf += sA; teamA.ga += sB;
        teamB.gf += sB; teamB.ga += sA;
        
        // 승무패에 따른 승점 누적
        if (sA > sB) { teamA.pts += 3; } 
        else if (sA < sB) { teamB.pts += 3; } 
        else { teamA.pts += 1; teamB.pts += 1; }
    }

    // 2. 폼에서 넘어온 6경기의 데이터로 매치를 진행합니다.
    // [1차전]
    playMatch(teamKR, teamMX, req.body.kr_mx_kr, req.body.kr_mx_mx);
    playMatch(teamCZ, teamSA, req.body.cz_sa_cz, req.body.cz_sa_sa);
    // [2차전]
    playMatch(teamKR, teamCZ, req.body.kr_cz_kr, req.body.kr_cz_cz);
    playMatch(teamMX, teamSA, req.body.mx_sa_mx, req.body.mx_sa_sa);
    // [3차전]
    playMatch(teamKR, teamSA, req.body.kr_sa_kr, req.body.kr_sa_sa);
    playMatch(teamMX, teamCZ, req.body.mx_cz_mx, req.body.mx_cz_cz);

    // 3. 전체 득실차 재계산 및 정렬 (승점 > 득실차 > 다득점)
    simTeams.forEach(t => t.gd = t.gf - t.ga);
    simTeams.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

    // 4. 계산된 데이터를 현재 화면 데이터로 업데이트
    currentTeamsData = simTeams;

    res.render('index', { teams: currentTeamsData });
});

app.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});