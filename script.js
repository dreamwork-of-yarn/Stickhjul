let projects =
    JSON.parse(localStorage.getItem("projects")) || [];

const canvas =
    document.getElementById("wheel");

const ctx =
    canvas.getContext("2d");

let rotation = 0;

const colors = [
    "#FF6B6B",
    "#4ECDC4",
    "#FFD166",
    "#6A4C93",
    "#06D6A0",
    "#EF476F",
    "#118AB2",
    "#F78C6B"
];

function renderGarland() {

    const garland =
        document.getElementById("garland");

    const svgNamespace =
        "http://www.w3.org/2000/svg";

    const svg =
        document.createElementNS(svgNamespace, "svg");

    svg.setAttribute("viewBox", "0 0 1000 230");
    svg.setAttribute("preserveAspectRatio", "none");

    const sides = [
        {
            start: [0, 130],
            control: [150, 170],
            end: [350, 0]
        },
        {
            start: [650, 0],
            control: [850, 170],
            end: [1000, 130]
        }
    ];

    sides.forEach((side, sideIndex) => {

        const [startX, startY] = side.start;
        const [controlX, controlY] = side.control;
        const [endX, endY] = side.end;

        const string =
            document.createElementNS(svgNamespace, "path");

        string.setAttribute(
            "d",
            `M ${startX} ${startY} Q ${controlX} ${controlY} ${endX} ${endY}`
        );
        string.setAttribute("fill", "none");
        string.setAttribute("stroke", "#765f4a");
        string.setAttribute("stroke-width", "2");
        svg.appendChild(string);

        for (let index = 0; index < 13; index++) {

            const t = index / 12;
            const inverseT = 1 - t;
            const x =
                inverseT * inverseT * startX +
                2 * inverseT * t * controlX +
                t * t * endX;
            const y =
                inverseT * inverseT * startY +
                2 * inverseT * t * controlY +
                t * t * endY;
            const tangentX =
                2 * inverseT * (controlX - startX) +
                2 * t * (endX - controlX);
            const tangentY =
                2 * inverseT * (controlY - startY) +
                2 * t * (endY - controlY);
            const tangentLength =
                Math.hypot(tangentX, tangentY);
            const unitX = tangentX / tangentLength;
            const unitY = tangentY / tangentLength;
            const halfWidth = 12;
            const drop = 23;
            const flag =
                document.createElementNS(svgNamespace, "polygon");

            flag.setAttribute(
                "points",
                [
                    `${x - unitX * halfWidth},${y - unitY * halfWidth}`,
                    `${x + unitX * halfWidth},${y + unitY * halfWidth}`,
                    `${x - unitY * drop},${y + unitX * drop}`
                ].join(" ")
            );
            flag.setAttribute(
                "fill",
                colors[(index + sideIndex) % colors.length]
            );
            svg.appendChild(flag);
        }
    });

    garland.appendChild(svg);
}

function saveProjects() {

    localStorage.setItem(
        "projects",
        JSON.stringify(projects)
    );
}

function addProject() {

    const input =
        document.getElementById("projectInput");

    if (input.value.trim() === "") {
        return;
    }

    projects.push(input.value.trim());

    saveProjects();

    input.value = "";

    renderList();
    drawWheel();
}

function removeProject(index) {

    projects.splice(index, 1);

    saveProjects();

    renderList();
    drawWheel();
}

function renderList() {

    const list =
        document.getElementById("projectList");

    list.innerHTML = "";

    projects.forEach((project, index) => {

        const li =
            document.createElement("li");

        li.innerHTML = `
            ${project}
            <button
    class="deleteButton"
    onclick="removeProject(${index})">
                ❌
            </button>
        `;

        list.appendChild(li);
    });
}

function drawWheel() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    const centerX = 300;
    const centerY = 320;
    const radius = 230;

    if (projects.length === 0) {

        ctx.beginPath();

        ctx.arc(
            centerX,
            centerY,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#dddddd";
        ctx.fill();

        return;
    }

    const slice =
        (Math.PI * 2) / projects.length;

    projects.forEach((project, index) => {

        const start =
            index * slice + rotation;

        const end =
            start + slice;

        ctx.beginPath();

        ctx.moveTo(
            centerX,
            centerY
        );

        ctx.arc(
            centerX,
            centerY,
            radius,
            start,
            end
        );

        ctx.closePath();

        ctx.fillStyle =
            colors[index % colors.length];

        ctx.fill();

        ctx.save();

        ctx.translate(
            centerX,
            centerY
        );

        ctx.rotate(
            start + slice / 2
        );

        ctx.fillStyle = "white";

        ctx.font = "22px Arial";

        ctx.textAlign = "center";

        ctx.fillText(
            project,
            145,
            0
        );

        ctx.restore();
    });

    // Pilen ▼

    ctx.beginPath();

    ctx.moveTo(300, 70);
    ctx.lineTo(275, 20);
    ctx.lineTo(325, 20);

    ctx.closePath();

    ctx.fillStyle = "black";

    ctx.fill();
}

function spinWheel() {

    if (projects.length === 0) {
        return;
    }

    const winner =
        Math.floor(
            Math.random() *
            projects.length
        );

    const slice =
        (Math.PI * 2) /
        projects.length;

    const winnerMiddle =
        (winner * slice) +
    (slice / 2);

    const startRotation =
        rotation;

    const pointerAngle =
        (Math.PI * 3) / 2;

    const normalizedRotation =
        ((startRotation % (Math.PI * 2)) +
            (Math.PI * 2)) %
        (Math.PI * 2);

    const currentWinnerAngle =
        normalizedRotation +
        winnerMiddle;

    let angleToPointer =
        pointerAngle -
        (currentWinnerAngle %
            (Math.PI * 2));

    if (angleToPointer < 0) {
        angleToPointer +=
            Math.PI * 2;
    }

    const targetRotation =
        startRotation +
        (Math.PI * 12) +
        angleToPointer;

    let startTime = null;

    function animate(time) {

        if (!startTime) {
            startTime = time;
        }

        const progress =
            Math.min(
                (time - startTime) / 4000,
                1
            );

        const ease =
            1 -
            Math.pow(
                1 - progress,
                4
            );

        rotation =
            startRotation +
            (
                targetRotation -
                startRotation
            ) *
            ease;

        drawWheel();

        if (progress < 1) {

            requestAnimationFrame(
                animate
            );

        } else {

            rotation =
                targetRotation;

            drawWheel();

            const finalPointerAngle =
                (pointerAngle -
                    rotation %
                    (Math.PI * 2) +
                    (Math.PI * 2)) %
                (Math.PI * 2);

            const selectedIndex =
                Math.floor(
                    finalPointerAngle /
                    slice
                ) %
                projects.length;

            document
                .getElementById("result")
                .textContent =
                `🧶 Du ska sticka: ${projects[selectedIndex]}`;
        }
    }

    requestAnimationFrame(
        animate
    );
}

document
    .getElementById(
        "projectInput"
    )
    .addEventListener(
        "keydown",
        function(event) {

            if (
                event.key ===
                "Enter"
            ) {
                addProject();
            }

        }

    );

renderGarland();
renderList();
drawWheel();