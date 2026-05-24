const radios = document.querySelectorAll("input[name='clase']");
const octetos = [o1, o2, o3, o4];

let claseSeleccionada = "";
let ipValidada = false;

const rangos = {
  A: { min: 1, max: 127, inicial: "1.0.0.0", final: "127.255.255.255", mascara: "255.0.0.0" },
  B: { min: 128, max: 191, inicial: "128.0.0.0", final: "191.255.255.255", mascara: "255.255.0.0" },
  C: { min: 192, max: 223, inicial: "192.0.0.0", final: "223.255.255.255", mascara: "255.255.255.0" }
};

function limpiarTabla(mensaje = "Aún no hay resultados.") {
  tablaResultados.innerHTML = `<tr><td colspan="8" class="empty">${mensaje}</td></tr>`;
}

function limpiarResumen() {
  ipResumen.textContent = "---";
  claseResumen.textContent = "---";
  mascaraResumen.textContent = "---";
}

function soloNumeros(input) {
  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, input.maxLength || 3);
  });
}

[...octetos, cantidad].forEach(soloNumeros);

radios.forEach(radio => {
  radio.addEventListener("change", () => {
    claseSeleccionada = radio.value;
    ipValidada = false;

    const clase = rangos[claseSeleccionada];

    rangoInicial.value = clase.inicial;
    rangoFinal.value = clase.final;

    octetos.forEach(input => {
      input.disabled = false;
      input.value = "";
    });

    cantidad.value = "";
    cantidad.disabled = true;
    validar.disabled = false;
    generar.disabled = true;
    limpiar.disabled = false;

    limpiarTabla();
    limpiarResumen();

    estado.textContent = `Clase ${claseSeleccionada} seleccionada. Ahora ingrese la IP inicial.`;
    o1.focus();
  });
});

validar.addEventListener("click", () => {
  if (!claseSeleccionada) {
    alert("Seleccione una clase de IP.");
    return;
  }

  const valores = octetos.map(input => input.value.trim());

  for (let i = 0; i < valores.length; i++) {
    if (valores[i] === "") {
      alert(`Ingrese el octeto ${i + 1}.`);
      octetos[i].focus();
      return;
    }

    const numero = Number(valores[i]);

    if (numero < 0 || numero > 255) {
      alert(`El octeto ${i + 1} debe estar entre 0 y 255.`);
      octetos[i].value = "";
      octetos[i].focus();
      return;
    }
  }

  const nums = valores.map(Number);
  const clase = rangos[claseSeleccionada];

  if (nums[0] < clase.min || nums[0] > clase.max) {
    alert(`La IP ingresada no pertenece a la Clase ${claseSeleccionada}.`);
    o1.value = "";
    o1.focus();
    return;
  }

  ipValidada = true;

  ipResumen.textContent = nums.join(".");
  claseResumen.textContent = `Clase ${claseSeleccionada}`;
  mascaraResumen.textContent = clase.mascara;

  octetos.forEach(input => input.disabled = true);
  radios.forEach(radio => radio.disabled = true);

  validar.disabled = true;
  cantidad.disabled = false;
  generar.disabled = false;

  estado.textContent = "IP validada correctamente. Ingrese la cantidad de redes.";
  cantidad.focus();

  alert("IP válida correctamente.");
});

generar.addEventListener("click", () => {
  if (!ipValidada) {
    alert("Primero debe validar la IP.");
    return;
  }

  const total = Number(cantidad.value);

  if (!total || total <= 0) {
    alert("Ingrese una cantidad válida de redes.");
    cantidad.focus();
    return;
  }

  const base = octetos.map(input => Number(input.value));

  let bits = 0;
  while ((2 ** bits) < total) bits++;

  const salto = 256 / (2 ** bits);
  const mascaraUltimo = 256 - salto;
  const mascara = `255.255.255.${mascaraUltimo}`;

  tablaResultados.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const avance = base[3] + (i * salto);
    const extraTercerOcteto = Math.floor(avance / 256);
    const cuarto = avance % 256;

    const n1 = base[0];
    const n2 = base[1];
    const n3 = base[2] + extraTercerOcteto;

    const subred = `${n1}.${n2}.${n3}.${cuarto}`;
    const primera = `${n1}.${n2}.${n3}.${cuarto + 1}`;
    const ultima = `${n1}.${n2}.${n3}.${cuarto + salto - 2}`;
    const broadcast = `${n1}.${n2}.${n3}.${cuarto + salto - 1}`;
    const puerta = primera;

    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${i + 1}</td>
      <td>${subred}</td>
      <td>${primera}</td>
      <td>${ultima}</td>
      <td>${broadcast}</td>
      <td>${mascara}</td>
      <td>${salto}</td>
      <td>${puerta}</td>
    `;

    tablaResultados.appendChild(fila);
  }

  cantidad.disabled = true;
  generar.disabled = true;
  estado.textContent = "Cálculo generado correctamente.";
});

limpiar.addEventListener("click", () => {
  limpiarTabla();
  cantidad.value = "";
  cantidad.disabled = ipValidada ? false : true;
  generar.disabled = ipValidada ? false : true;
});

reiniciar.addEventListener("click", () => location.reload());
