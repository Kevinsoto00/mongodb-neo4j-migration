require('dotenv').config();

const { MongoClient } = require('mongodb');
const neo4j = require('neo4j-driver');

// Configuración
const BATCH_SIZE = 500;

// Limpieza de documentos de MongoDB
function limpiarDocumento(doc) {
    const limpio = {};

    for (const [key, value] of Object.entries(doc)) {
        if (!key || key.trim() === '') continue;
        if (key === '_id') continue;

        // Ignorar columnas vacías del archivo original
        if (/^__\d+$/.test(key)) continue;

        if (value instanceof Date) {
            limpio[key] = value.toISOString();
        } else if (typeof value === 'object' && value !== null) {
            limpio[key] = JSON.stringify(value);
        } else {
            limpio[key] = value;
        }
    }

    return limpio;
}

// Migración por lotes
async function migrarLote(session, documentos) {
    const filas = [];

    for (const doc of documentos) {
        const props = limpiarDocumento(doc);

        if (props.id_local == null || props.num_terraza == null) {
            console.warn('Registro omitido: falta id_local o num_terraza');
            continue;
        }

        filas.push({
            id_local: props.id_local,
            num_terraza: props.num_terraza,
            props
        });
    }

    if (filas.length === 0) return 0;

    await session.executeWrite(async tx => {
        await tx.run(`
            UNWIND $filas AS fila

            MERGE (t:Terrazas {
                id_local: fila.id_local,
                num_terraza: fila.num_terraza
            })

            SET t += fila.props

            MERGE (l:Local {
                id_local: fila.id_local
            })

            SET l.nombre = coalesce(fila.props.Nombre, l.nombre),
                l.cod_postal = coalesce(fila.props.Cod_Postal, l.cod_postal)

            MERGE (l)-[:TIENE_TERRAZA]->(t)

            FOREACH (_ IN CASE
                WHEN fila.props.desc_barrio_local IS NOT NULL
                AND fila.props.desc_barrio_local <> ''
                THEN [1] ELSE [] END |

                MERGE (b:Barrio {
                    nombre: fila.props.desc_barrio_local
                })

                MERGE (l)-[:EN_BARRIO]->(b)
            )

            FOREACH (_ IN CASE
                WHEN fila.props.desc_periodo_terraza IS NOT NULL
                AND fila.props.desc_periodo_terraza <> ''
                THEN [1] ELSE [] END |

                MERGE (tipo:TipoTerraza {
                    nombre: fila.props.desc_periodo_terraza
                })

                MERGE (t)-[:ES_TIPO]->(tipo)
            )
        `, { filas });
    });

    return filas.length;
}

// Función principal
async function main() {
    let mongoClient;
    let driver;
    let session;

    try {
        console.log('======================================');
        console.log(' MIGRACIÓN MONGODB A NEO4J');
        console.log('======================================');

        // Conectar con MongoDB
        mongoClient = new MongoClient(process.env.MONGO_URI);
        await mongoClient.connect();

        console.log('MongoDB conectado correctamente');

        const db = mongoClient.db(process.env.MONGO_DB);
        const collection = db.collection(
            process.env.MONGO_COLLECTION
        );

        const totalMongo = await collection.countDocuments();

        // Conectar con Neo4j
        driver = neo4j.driver(
            process.env.NEO4J_URI,
            neo4j.auth.basic(
                process.env.NEO4J_USER,
                process.env.NEO4J_PASSWORD
            )
        );

        await driver.verifyConnectivity();

        console.log('Neo4j conectado correctamente');

        session = driver.session();

        // Crear restricción para evitar duplicados
        await session.run(`
            CREATE CONSTRAINT terrazas_id_unico IF NOT EXISTS
            FOR (t:Terrazas)
            REQUIRE (t.id_local, t.num_terraza) IS UNIQUE
        `);

        console.log('Restricción de unicidad verificada');

        // Leer y migrar registros por lotes
        const cursor = collection.find();
        let lote = [];
        let migrados = 0;

        for await (const doc of cursor) {
            lote.push(doc);

            if (lote.length >= BATCH_SIZE) {
                migrados += await migrarLote(session, lote);
                lote = [];

                console.log(`Registros procesados: ${migrados}`);
            }
        }

        // Procesar el último lote
        if (lote.length > 0) {
            migrados += await migrarLote(session, lote);
        }

        // Comprobar resultados
        const resultado = await session.run(`
            MATCH (t:Terrazas)
            RETURN count(t) AS total
        `);

        const totalNeo4j = resultado.records[0]
            .get('total')
            .toNumber();

        console.log('\n======================================');
        console.log(' MIGRACIÓN FINALIZADA');
        console.log('======================================');
        console.log('Registros en MongoDB:', totalMongo);
        console.log('Registros procesados:', migrados);
        console.log('Nodos Terrazas en Neo4j:', totalNeo4j);
        console.log('======================================');

    } catch (error) {
        console.error('\nError durante la migración:');
        console.error(error.message);

    } finally {
        if (session) await session.close();
        if (driver) await driver.close();
        if (mongoClient) await mongoClient.close();
    }
}

main();