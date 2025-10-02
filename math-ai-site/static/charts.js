let chart = null;

document.getElementById("plot-btn").addEventListener("click", async (event) => {
    event.preventDefault();

    const expr = document.getElementById("function-input").value;

    const res = await fetch("/api/graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expression: expr })
    });

    const data = await res.json();

    if (data.error) {
        alert("Ошибка: " + data.error);
        return;
    }

    const ctx = document.getElementById("graph").getContext("2d");
    if (chart) chart.destroy();

    const datasets = data.functions.map((fn, index) => {
        if (fn.error) {
            alert("Ошибка в " + fn.expression + ": " + fn.error);
            return null;
        }

        return {
            label: fn.expression,
            data: data.x.map((xVal, i) => ({ x: xVal, y: fn.y[i] })),
            borderColor: `hsl(${index * 60}, 70%, 50%)`,
            borderWidth: 2,
            fill: false,
            showLine: true
        };
    }).filter(Boolean);

    chart = new Chart(ctx, {
        type: "line",
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            parsing: false,
            scales: {
                x: { type: "linear", position: "bottom" },
                y: { beginAtZero: false }
            }
        }
    });
});
