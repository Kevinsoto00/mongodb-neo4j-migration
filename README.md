# MongoDB to Neo4j Data Migration

![Node.js](https://img.shields.io/badge/Node.js-24-green?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?logo=mongodb)
![Neo4j](https://img.shields.io/badge/Neo4j-Graph%20Database-blue?logo=neo4j)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow?logo=javascript)
![Docker](https://img.shields.io/badge/Docker-Containers-blue?logo=docker)
![License](https://img.shields.io/badge/License-MIT-blue)

## Descripción

Proyecto de integración y migración de datos entre **MongoDB y Neo4j**, desarrollado con Node.js y JavaScript.

El objetivo es extraer información almacenada en una base de datos documental MongoDB, transformarla y trasladarla a una base de datos orientada a grafos Neo4j, creando nodos y relaciones que permitan representar la información de manera estructurada.

El proyecto utiliza procesamiento por lotes, consultas Cypher y operaciones MERGE para evitar duplicados durante la migración.

## Tecnologías utilizadas

- **JavaScript / Node.js:** desarrollo del proceso de migración.
- **MongoDB:** almacenamiento de datos de origen.
- **Neo4j:** almacenamiento y modelado de datos mediante grafos.
- **Neo4j Driver:** conexión entre Node.js y Neo4j.
- **MongoDB Driver:** comunicación con MongoDB.
- **Docker:** administración de los servicios de bases de datos.
- **Dotenv:** administración de variables de entorno.
- **Git y GitHub:** control de versiones y publicación del proyecto.

## Arquitectura del proyecto

El flujo de trabajo se compone de las siguientes etapas:

1. Conexión con MongoDB.
2. Lectura de los documentos almacenados.
3. Limpieza y transformación de los datos.
4. Procesamiento de registros en lotes de 500.
5. Conexión con Neo4j.
6. Creación o actualización de nodos mediante MERGE.
7. Establecimiento de relaciones entre los elementos.
8. Verificación de los resultados de la migración.

## Modelo de datos

El modelo de grafos utiliza cuatro tipos principales de nodos:

| Nodo | Descripción |
|---|---|
| Terrazas | Información de las terrazas de establecimientos. |
| Local | Información de los establecimientos. |
| Barrio | Ubicación por barrio. |
| TipoTerraza | Clasificación del periodo de terraza. |

### Relaciones

- `TIENE_TERRAZA`: conecta un establecimiento con sus terrazas.
- `EN_BARRIO`: relaciona un establecimiento con su barrio.
- `ES_TIPO`: relaciona una terraza con su clasificación.

### Evidencia del modelo en Neo4j

![Modelo de datos Neo4j](evidencias/modelo_grafo_neo4j.png)

## Estructura del proyecto

```text
mongodb-neo4j-migration/
│
├── docker/
│   └── docker-compose.yml
│
├── evidencias/
│   └── modelo_grafo_neo4j.png
│
├── src/
│   └── migrar.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Requisitos previos

Para ejecutar el proyecto se necesita:

- Node.js.
- npm.
- MongoDB.
- Neo4j.
- Docker Desktop (si se utilizan contenedores).

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/Kevinsoto00/mongodb-neo4j-migration.git
```

### 2. Entrar en el directorio

```bash
cd mongodb-neo4j-migration
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` a partir de `.env.example`.

Configurar las conexiones:

```env
MONGO_URI=mongodb://localhost:27017
MONGO_DB=Madrid
MONGO_COLLECTION=Terrazas

NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=TU_PASSWORD
```

**Importante:** sustituir `TU_PASSWORD` por la contraseña configurada en Neo4j. El archivo `.env` no debe publicarse en GitHub.

### 5. Preparar las bases de datos

MongoDB debe contener la base de datos `Madrid` y la colección `Terrazas`, con los registros que se desean migrar.

Neo4j debe estar disponible mediante el protocolo Bolt en el puerto 7687.

### 6. Ejecutar la migración

```bash
npm start
```

## Resultados obtenidos

En las pruebas realizadas se obtuvieron los siguientes resultados:

| Indicador | Resultado |
|---|---:|
| Registros en MongoDB | 2,999 |
| Registros procesados | 2,999 |
| Nodos Terrazas en Neo4j | 2,999 |
| Tamaño del lote | 500 |
| Registros duplicados detectados | 0 |

La migración finalizó correctamente y se verificó la integridad de los registros mediante consultas Cypher.

## Características técnicas

- Integración de dos tecnologías NoSQL.
- Procesamiento asíncrono con Node.js.
- Migración de datos por lotes.
- Transformación y limpieza de documentos.
- Modelado de información mediante grafos.
- Creación de relaciones entre nodos.
- Restricciones de unicidad.
- Operaciones MERGE para evitar duplicados.
- Configuración mediante variables de entorno.

## Autor

Kevin Soto

Estudiante de Ingeniería en Software.

GitHub: [@Kevinsoto00](https://github.com/Kevinsoto00)

---

