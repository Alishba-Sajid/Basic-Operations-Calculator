const proxy = "https://corsproxy.io/?url=";
const serviceUrl = "http://www.dneonline.com/calculator.asmx";

let num1 = "";
let num2 = "";
let operation = "";
let isSecondNum = false;

const display = document.getElementById("display");

document.querySelectorAll("button[data-num]").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!isSecondNum) {
      num1 += btn.dataset.num;
    } else {
      num2 += btn.dataset.num;
    }
    display.value = `${num1}${operationSymbol(operation)}${num2}`;
  });
});

document.querySelectorAll("button[data-op]").forEach(btn => {
  btn.addEventListener("click", () => {
    if (!num1) return; 
    operation = btn.dataset.op;
    isSecondNum = true;
    display.value = `${num1}${operationSymbol(operation)}`;
  });
});

document.getElementById("clear").addEventListener("click", () => {
  num1 = "";
  num2 = "";
  operation = "";
  isSecondNum = false;
  display.value = "";
});

document.getElementById("equals").addEventListener("click", async () => {
  if (!num1 || !num2 || !operation) return;

  display.value = `${num1}${operationSymbol(operation)}${num2} = ...`;

  const soapBody = `<?xml version="1.0" encoding="utf-8"?>
    <soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                   xmlns:xsd="http://www.w3.org/2001/XMLSchema"
                   xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
      <soap:Body>
        <${operation} xmlns="http://tempuri.org/">
          <intA>${num1}</intA>
          <intB>${num2}</intB>
        </${operation}>
      </soap:Body>
    </soap:Envelope>`;

  try {
    const response = await fetch(proxy + encodeURIComponent(serviceUrl), {
      method: "POST",
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        "SOAPAction": `http://tempuri.org/${operation}`
      },
      body: soapBody
    });

    const text = await response.text();
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(text, "text/xml");

    const tagName = operation + "Result";
    const resultValue = xmlDoc.getElementsByTagName(tagName)[0].textContent;

    display.value = `${num1}${operationSymbol(operation)}${num2} = ${resultValue}`;

  
    num1 = resultValue;
    num2 = "";
    isSecondNum = false;

  } catch (err) {
    display.value = "Error";
    console.error(err);
  }
});


function operationSymbol(opName) {
  switch(opName) {
    case "Add": return " + ";
    case "Subtract": return " - ";
    case "Multiply": return " × ";
    case "Divide": return " ÷ ";
    default: return "";
  }
}
