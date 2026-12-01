// SERVICIOS Y PRECIOS DE AMANAS
// Edita aquí los precios (en pesos, sin puntos). Guarda y sube el archivo.
//   precio: 12000        -> precio fijo
//   desde: 35000         -> "desde $35.000"
//   min / max            -> rango según largo del cabello (talla Ss a XxL)
//   opciones: [...]      -> mismo servicio con distintas marcas
//   cotizar: true        -> se cotiza por WhatsApp
//   nota: "..."          -> texto chico bajo el servicio
window.AMANAS = {
  "tallas": [
    {
      "talla": "Ss",
      "largo": "Bajo la oreja"
    },
    {
      "talla": "S",
      "largo": "Cuello o clavícula"
    },
    {
      "talla": "M",
      "largo": "Hombros"
    },
    {
      "talla": "L",
      "largo": "Media espalda"
    },
    {
      "talla": "XL",
      "largo": "Cintura"
    },
    {
      "talla": "XxL",
      "largo": "Zona lumbar o caderas"
    }
  ],
  "categorias": [
    {
      "nombre": "Cortes",
      "servicios": [
        {
          "nombre": "Corte femenino",
          "precio": 12000
        },
        {
          "nombre": "Corte masculino",
          "precio": 12000
        },
        {
          "nombre": "Corte niño/niña",
          "precio": 12000
        }
      ]
    },
    {
      "nombre": "Caballeros",
      "servicios": [
        {
          "nombre": "Lavado",
          "precio": 2000
        },
        {
          "nombre": "Corte Premium",
          "precio": 35000,
          "nota": "Incluye corte, cejas, barba, lavado, depilación de nariz, vapor de ozono y limpieza."
        },
        {
          "nombre": "Perfilado de barba",
          "precio": 6000
        },
        {
          "nombre": "Perfilado de cejas",
          "precio": 4000
        },
        {
          "nombre": "Rizos",
          "desde": 35000,
          "nota": "Precio final según evaluación."
        },
        {
          "nombre": "Alisado",
          "desde": 35000,
          "nota": "Precio final según evaluación."
        },
        {
          "nombre": "Tinte",
          "desde": 25000,
          "nota": "Precio final según evaluación."
        },
        {
          "nombre": "Mechas",
          "desde": 40000,
          "nota": "Precio final según evaluación."
        }
      ]
    },
    {
      "nombre": "Dama – Básicos",
      "servicios": [
        {
          "nombre": "Lavado normal",
          "precio": 5000
        },
        {
          "nombre": "Lavado detox",
          "precio": 8000
        },
        {
          "nombre": "Lavado especial",
          "precio": 10000
        },
        {
          "nombre": "Cejas",
          "precio": 6000
        },
        {
          "nombre": "Cejas con henna o diseño con henna",
          "precio": 12000
        },
        {
          "nombre": "Aplicación de tintura",
          "precio": 15000,
          "nota": "Aplicación de tu propio producto."
        },
        {
          "nombre": "Rizos",
          "desde": 40000,
          "nota": "Precio final según evaluación."
        }
      ]
    },
    {
      "nombre": "Secado",
      "nota": "Incluye lavado y peinado básico.",
      "servicios": [
        {
          "nombre": "Secado",
          "min": 10000,
          "max": 22000
        }
      ]
    },
    {
      "nombre": "Color",
      "servicios": [
        {
          "nombre": "Retoque de raíz",
          "min": 35000,
          "max": 60000
        },
        {
          "nombre": "Tinte global",
          "min": 35000,
          "max": 80000
        },
        {
          "nombre": "Mechas",
          "min": 50000,
          "max": 120000
        },
        {
          "nombre": "Mechas + fondo",
          "opciones": [
            {
              "nombre": "Elgon/Davines",
              "min": 50000,
              "max": 120000
            },
            {
              "nombre": "Premium Wella",
              "min": 70000,
              "max": 180000
            }
          ]
        },
        {
          "nombre": "Balayage & Babylight",
          "opciones": [
            {
              "nombre": "Elgon/Davines",
              "min": 55000,
              "max": 150000
            },
            {
              "nombre": "Premium Wella",
              "min": 80000,
              "max": 200000
            }
          ]
        }
      ]
    },
    {
      "nombre": "Alisados",
      "servicios": [
        {
          "nombre": "Keraliss / Fullcacao",
          "min": 30000,
          "max": 80000,
          "nota": "Dura de 2 a 3 meses."
        },
        {
          "nombre": "Coffee Premium (Richie/Masmellow)",
          "min": 45000,
          "max": 100000
        },
        {
          "nombre": "Sic Technology",
          "min": 35000,
          "max": 85000
        }
      ]
    },
    {
      "nombre": "Tratamientos",
      "servicios": [
        {
          "nombre": "Hidrataciones",
          "min": 30000,
          "max": 60000
        },
        {
          "nombre": "Boost21 (Ledman)",
          "min": 25000,
          "max": 50000
        },
        {
          "nombre": "Corte bordado",
          "min": 18000,
          "max": 30000,
          "nota": "Elimina puntas abiertas sin perder largo."
        }
      ]
    },
    {
      "nombre": "Especiales de color",
      "nota": "Precio a cotizar. Se paga un abono del 30% después de confirmar la cotización.",
      "servicios": [
        {
          "nombre": "Babylight",
          "cotizar": true,
          "nota": "Envíanos tu foto actual y una de referencia."
        },
        {
          "nombre": "Ombré",
          "cotizar": true,
          "nota": "Envíanos tu foto actual y una de referencia."
        },
        {
          "nombre": "Brulée",
          "cotizar": true,
          "nota": "Envíanos tu foto actual y una de referencia."
        },
        {
          "nombre": "Tonos fantasía",
          "cotizar": true,
          "nota": "Envíanos tu foto actual y una de referencia."
        }
      ]
    }
  ]
};
