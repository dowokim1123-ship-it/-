const express = require('express');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

const initialTeamsData = [
    { name: '대한민국', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '멕시코', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '체코', pts: 0, gf: 0, ga: 0, gd: 0 },
    { name: '남아공', pts: 0, gf: 0, ga: 0, gd: 0 }
];

let currentTeamsData = JSON.parse(JSON.stringify(initialTeamsData));

app.get('/', (req, res) => {
    res.render('index', { teams: currentTeamsData });
});

app.get('/game', (req, res) => {
    res.render('game'); 
});

app.post('/predict', (req, res) => {
    
    let simTeams = JSON.parse(JSON.stringify(initialTeamsData));
    
    let teamKR = simTeams.find(t => t.name === '대한민국');
    let teamMX = simTeams.find(t => t.name === '멕시코');
    let teamCZ = simTeams.find(t => t.name === '체코');
    let teamSA = simTeams.find(t => t.name === '남아공');

    function playMatch(teamA, teamB, scoreA, scoreB) {
        let sA = parseInt(scoreA) || 0;
        let sB = parseInt(scoreB) || 0;
        
        teamA.gf += sA; teamA.ga += sB;
        teamB.gf += sB; teamB.ga += sA;
        
        if (sA > sB) { teamA.pts += 3; } 
        else if (sA < sB) { teamB.pts += 3; } 
        else { teamA.pts += 1; teamB.pts += 1; }
    }

    // 1차전
    playMatch(teamKR, teamMX, req.body.kr_mx_kr, req.body.kr_mx_mx);
    playMatch(teamCZ, teamSA, req.body.cz_sa_cz, req.body.cz_sa_sa);
    // 2차전
    playMatch(teamKR, teamCZ, req.body.kr_cz_kr, req.body.kr_cz_cz);
    playMatch(teamMX, teamSA, req.body.mx_sa_mx, req.body.mx_sa_sa);
    // 3차전
    playMatch(teamKR, teamSA, req.body.kr_sa_kr, req.body.kr_sa_sa);
    playMatch(teamMX, teamCZ, req.body.mx_cz_mx, req.body.mx_cz_cz);

    simTeams.forEach(t => t.gd = t.gf - t.ga);
    simTeams.sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

    currentTeamsData = simTeams;

    res.render('index', { teams: currentTeamsData });
});

app.listen(PORT, () => {
    console.log(`서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});