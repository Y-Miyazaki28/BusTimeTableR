// 柏原市「きらめき号」モックデータ（ローカルフォールバック用）
let busData = {
    stops: [
        { id: "s1", name: "柏原駅西口" },
        { id: "s2", name: "市役所" },
        { id: "s3", name: "法善寺駅" },
        { id: "s4", name: "堅下駅" },
        { id: "s5", name: "国分駅" }
    ],
    // 1日の時刻表データ（簡略版）
    routes: [
        {
            routeId: "route1",
            routeName: "きらめき1号（柏原ルート）",
            schedule: [
                { stopId: "s1", time: "06:15" },
                { stopId: "s2", time: "06:20" },
                { stopId: "s3", time: "06:35" },
                { stopId: "s4", time: "06:45" },
                { stopId: "s2", time: "07:00" },
                { stopId: "s1", time: "07:05" },

                { stopId: "s1", time: "09:00" },
                { stopId: "s2", time: "09:05" },
                { stopId: "s3", time: "09:20" },
                { stopId: "s4", time: "09:30" },
                { stopId: "s2", time: "09:45" },
                { stopId: "s1", time: "09:50" },

                { stopId: "s1", time: "12:00" },
                { stopId: "s2", time: "12:05" },
                { stopId: "s3", time: "12:20" },
                { stopId: "s4", time: "12:30" },
                { stopId: "s2", time: "12:45" },
                { stopId: "s1", time: "12:50" },

                { stopId: "s1", time: "15:00" },
                { stopId: "s2", time: "15:05" },
                { stopId: "s3", time: "15:20" },
                { stopId: "s4", time: "15:30" },
                { stopId: "s2", time: "15:45" },
                { stopId: "s1", time: "15:50" }
            ]
        },
        {
            routeId: "route5",
            routeName: "きらめき5号",
            schedule: [
                { stopId: "s5", time: "07:00" },
                { stopId: "s2", time: "07:20" },
                { stopId: "s1", time: "07:25" },
                { stopId: "s5", time: "07:45" },

                { stopId: "s5", time: "10:00" },
                { stopId: "s2", time: "10:20" },
                { stopId: "s1", time: "10:25" },
                { stopId: "s5", time: "10:45" },

                { stopId: "s5", time: "13:00" },
                { stopId: "s2", time: "13:20" },
                { stopId: "s1", time: "13:25" },
                { stopId: "s5", time: "13:45" },

                { stopId: "s5", time: "16:00" },
                { stopId: "s2", time: "16:20" },
                { stopId: "s1", time: "16:25" },
                { stopId: "s5", time: "16:45" }
            ]
        }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const timeInputEl = document.getElementById('timeInput');
    const syncTimeBtn = document.getElementById('syncTimeBtn');
    const updateDataBtn = document.getElementById('updateDataBtn');
    const updateIcon = document.getElementById('updateIcon');
    const stopSelectEl = document.getElementById('stopSelect');
    const resultsSection = document.getElementById('resultsSection');
    const busListEl = document.getElementById('busList');
    const routeDetailsCard = document.getElementById('routeDetailsCard');
    const selectedBusName = document.getElementById('selectedBusName');
    const routeTimelineList = document.getElementById('routeTimelineList');
    const lastUpdatedText = document.getElementById('lastUpdatedText');
    const routeTimelineContainer = document.querySelector('.route-timeline');

    let currentBuses = []; // 指定時刻以降のバスリストを保持
    let isTimeSynced = true; // 現在時刻と同期しているか

    // バス停IDから名前を取得するヘルパー
    function getStopName(id) {
        const stop = busData.stops.find(s => s.id === id);
        return stop ? stop.name : "不明";
    }

    // 文字列(HH:MM)から今日のDateオブジェクトを作成するヘルパー
    function getTimeObject(timeStr) {
        const [hours, minutes] = timeStr.split(':').map(Number);
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        return date;
    }

    // DateオブジェクトからHH:MM形式の文字列を取得
    function formatTime(date) {
        return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }

    // 時計の同期処理（ユーザーが手動で変えていない場合）
    function syncClock() {
        if (!isTimeSynced) return;
        const now = new Date();
        timeInputEl.value = formatTime(now);
    }

    // 初回実行と1分ごとの更新
    syncClock();
    setInterval(syncClock, 60000);

    // 時間を手動で変更した場合
    timeInputEl.addEventListener('change', () => {
        isTimeSynced = false;
        syncTimeBtn.classList.remove('active');
        updateBusList();
    });

    // 「現在時刻に戻す」ボタン
    syncTimeBtn.addEventListener('click', () => {
        isTimeSynced = true;
        syncClock();
        updateBusList();
    });

    // データ更新機能
    async function fetchLatestData(isInitialListInit = false) {
        updateIcon.classList.add('spin');
        try {
            // キャッシュを防ぐためクエリパラメータを付与してdata.jsonを取得
            const res = await fetch('data.json?t=' + new Date().getTime());
            if (!res.ok) throw new Error('Data fetch failed');
            const data = await res.json();

            // 取得成功したらbusDataを上書き
            if (data && data.stops && data.routes) {
                busData = data;
                if (data.lastUpdated) {
                    lastUpdatedText.textContent = `データ更新日: ${data.lastUpdated}`;
                }
                console.log("data.json successfully loaded:", data.routes.length, "routes found.");
            }
        } catch (error) {
            console.warn('Failed to fetch data.json, using fallback mock data. If you are opening this file locally directly in the browser (file://), fetch() is blocked by CORS policy. Please host the folder using a local server (e.g. `npx serve` or `python -m http.server`) to enable the update button.', error);
            alert("ローカル環境(file://)ではブラウザのセキュリティ制限により data.json を読み込めません。\n最新データを反映させるには、ローカルサーバー経由（例: python -m http.server 等）でアクセスしてください。");
            // file:// プロトコル等でCORSエラーになった場合はローカルのモックデータをそのまま利用する
        } finally {
            if (isInitialListInit) {
                initStopSelect();
            } else {
                updateBusList();
            }
            setTimeout(() => {
                updateIcon.classList.remove('spin');
            }, 500); // UXのため最低500msは回す
        }
    }

    updateDataBtn.addEventListener('click', () => {
        fetchLatestData(false);
    });

    // バス停セレクトボックスの初期化
    function initStopSelect() {
        stopSelectEl.innerHTML = '<option value="">-- バス停を選択 --</option>'; // 初期化
        busData.stops.forEach(stop => {
            const option = document.createElement('option');
            option.value = stop.id;
            option.textContent = stop.name;
            stopSelectEl.appendChild(option);
        });

        // 保存された情報を復元
        const savedStopId = localStorage.getItem('selectedStopId');
        if (savedStopId && busData.stops.some(s => s.id === savedStopId)) {
            stopSelectEl.value = savedStopId;
            resultsSection.style.display = 'block';
            updateBusList();
        }
    }

    // バス停選択時のイベントリスナー
    stopSelectEl.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val) {
            localStorage.setItem('selectedStopId', val);
            resultsSection.style.display = 'block';
            updateBusList();
        } else {
            localStorage.removeItem('selectedStopId');
            resultsSection.style.display = 'none';
        }
        routeDetailsCard.style.display = 'none'; // 新しいバス停を選んだら詳細ルートは隠す
    });

    // バスのリストを更新する処理
    function updateBusList() {
        const selectedStopId = stopSelectEl.value;
        const targetTimeStr = timeInputEl.value;

        if (!selectedStopId || !targetTimeStr) return;

        const targetTimeObj = getTimeObject(targetTimeStr);
        let upcomingBuses = [];

        // 全ルートを走査し、選択されたバス停を出発する未来のバスを探す
        // *同じ路線の1運行(schedule配列全体)を1つのバス便として扱う*
        // ルートのschedule内に、対象のバス停があり、かつ時間がtargetTimeObj以降であるものを抽出

        busData.routes.forEach(route => {
            // ルートごとに「便」を特定するため、scheduleをひとまとまりではなく
            // "時刻が単調増加するまとまり"または単純化のため、全スケジュールから部分的に切り出す必要があるが、
            // 今回のモックデータは1日のスケジュールが直列で並んでいる。(同じ路線を何度も往復する)
            // そこで、「選択されたバス停」の「出発時刻」が条件を満たすインデックスを探し、
            // そのインデックス以降の残りのスケジュールを1便の予定とする。

            route.schedule.forEach((stopTime, index) => {
                if (stopTime.stopId === selectedStopId) {
                    const busTimeObj = getTimeObject(stopTime.time);
                    if (busTimeObj >= targetTimeObj) {
                        // 対象時刻以降に出発するバスを発見
                        // このバスの「1運行分」の全スケジュールを取得する
                        const fullTripSchedule = [];

                        // 1. 出発地点まで遡る
                        let tripStartIndex = index;
                        while (tripStartIndex > 0) {
                            const prev = getTimeObject(route.schedule[tripStartIndex - 1].time);
                            const curr = getTimeObject(route.schedule[tripStartIndex].time);
                            if (prev <= curr) {
                                tripStartIndex--;
                            } else {
                                break;
                            }
                        }

                        // 2. 終着地点まで進む
                        let tripEndIndex = index;
                        while (tripEndIndex < route.schedule.length - 1) {
                            const curr = getTimeObject(route.schedule[tripEndIndex].time);
                            const next = getTimeObject(route.schedule[tripEndIndex + 1].time);
                            if (next >= curr) {
                                tripEndIndex++;
                            } else {
                                break;
                            }
                        }

                        for (let i = tripStartIndex; i <= tripEndIndex; i++) {
                            fullTripSchedule.push(route.schedule[i]);
                        }

                        // 行き先(最終バス停)を取得
                        const finalStop = fullTripSchedule[fullTripSchedule.length - 1];

                        upcomingBuses.push({
                            routeId: route.routeId,
                            routeName: route.routeName,
                            departureTimeStr: stopTime.time,
                            departureTimeObj: busTimeObj,
                            destinationName: getStopName(finalStop.stopId),
                            scheduleList: fullTripSchedule,
                            focusedStopId: selectedStopId,
                            focusedTime: stopTime.time
                        });
                    }
                }
            });
        });

        // 出発時間順にソート
        upcomingBuses.sort((a, b) => a.departureTimeObj - b.departureTimeObj);

        currentBuses = upcomingBuses;
        renderBusList();
    }

    // バスリストの描画
    function renderBusList() {
        busListEl.innerHTML = '';

        // 詳細カードは一旦隠す
        routeDetailsCard.style.display = 'none';

        if (currentBuses.length === 0) {
            const li = document.createElement('li');
            li.className = 'no-bus-msg';
            li.textContent = '指定時刻以降に運行しているバスは見つかりませんでした。';
            busListEl.appendChild(li);
            return;
        }

        currentBuses.forEach((bus, index) => {
            const li = document.createElement('li');
            li.className = 'bus-list-item';
            li.dataset.index = index;

            li.innerHTML = `
                <div class="bus-list-item-time">${bus.departureTimeStr}</div>
                <div class="bus-list-item-info">
                    <div class="bus-list-item-route">${bus.routeName}</div>
                    <div style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">行き先：${bus.destinationName}</div>
                </div>
            `;

            li.addEventListener('click', () => {
                // 選択状態の更新
                document.querySelectorAll('.bus-list-item').forEach(el => el.classList.remove('selected'));
                li.classList.add('selected');

                // ルート詳細の表示
                showRouteDetails(bus);
            });

            busListEl.appendChild(li);
        });
    }

    // ルート詳細（全ルート表示）の表示
    function showRouteDetails(bus) {
        selectedBusName.textContent = `${bus.routeName} (${bus.departureTimeStr}発 - 行き先:${bus.destinationName})`;
        routeTimelineList.innerHTML = '';

        let focusedElement = null;

        bus.scheduleList.forEach((stopTime, index) => {
            const li = document.createElement('li');

            // 属性の付与
            if (index === 0) li.classList.add('start-stop');
            if (index === bus.scheduleList.length - 1) li.classList.add('end-stop');

            // ユーザーが選択した停留所かつ時刻が一致する場合を強調
            if (stopTime.stopId === bus.focusedStopId && stopTime.time === bus.focusedTime) {
                li.classList.add('current-focused-stop');
                focusedElement = li;
            }

            li.innerHTML = `
                <div class="stop-name">${getStopName(stopTime.stopId)}</div>
                <div class="stop-time">${stopTime.time}</div>
            `;
            routeTimelineList.appendChild(li);
        });

        routeDetailsCard.style.display = 'block';

        // スクロールアニメーション
        setTimeout(() => {
            // まずカード自体が見える位置に移動
            routeDetailsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

            // 次にタイムライン内の選択停留所をリストの先頭（見える範囲の上部）にスクロール
            if (focusedElement) {
                const containerRect = routeTimelineContainer.getBoundingClientRect();
                const elementRect = focusedElement.getBoundingClientRect();
                const scrollOffset = elementRect.top - containerRect.top + routeTimelineContainer.scrollTop;

                routeTimelineContainer.scrollTo({
                    top: scrollOffset,
                    behavior: 'smooth'
                });
            }
        }, 150);
    }

    // 初期化（まずはデータをフェッチしてからUIを構築）
    fetchLatestData(true);
});
