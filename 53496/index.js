import fs from 'fs';
import antlr4 from 'antlr4';
import CLiteLexer from './generated/CLiteLexer.js';
import CLiteParser from './generated/CLiteParser.js';

// === REQUISITO 1: Clase para capturar e informar errores léxicos y sintácticos ===
class ErrorInterprete extends antlr4.error.ErrorListener {
    constructor() {
        super();
        this.errores = [];
    }
    syntaxError(recognizer, offendingSymbol, line, column, msg, e) {
        this.errores.push(`Línea ${line}:${column} - Error: ${msg}`);
    }
}

function procesarAnalizador(rutaArchivo) {
    console.log(`=== PROCESANDO ARCHIVO: ${rutaArchivo} ===\n`);
    
    if (!fs.existsSync(rutaArchivo)) {
        console.error(`Error: El archivo '${rutaArchivo}' no existe en la raíz del proyecto.`);
        return;
    }

    const input = fs.readFileSync(rutaArchivo, 'utf-8');
    
    // -----------------------------------------------------------------
    // REQUISITO 2: Tabla de lexemas-tokens (Análisis Léxico)
    // -----------------------------------------------------------------
    const charsForLexer = new antlr4.InputStream(input);
    const lexerForTokens = new CLiteLexer(charsForLexer);
    
    console.log("=== 2. TABLA DE LEXEMAS Y TOKENS ===");
    console.log(String("LEXEMA").padEnd(25) + " | " + "TOKEN");
    console.log("-".repeat(50));
    
    let token = lexerForTokens.nextToken();
    while (token.type !== antlr4.Token.EOF) {
        let nombreToken = `'${token.text}'`;
        
        // Bloque de seguridad compatible con cualquier versión de ANTLR4 para Node.js
        try {
            nombreToken = CLiteLexer.vocabulary.getSymbolicName(token.type) || `'${token.text}'`;
        } catch (e) {
            try {
                nombreToken = lexerForTokens.symbolicNames[token.type] || `'${token.text}'`;
            } catch (e2) {
                nombreToken = `TOKEN_${token.type}`;
            }
        }

        console.log(`${String(token.text).padEnd(25)} | ${nombreToken}`);
        token = lexerForTokens.nextToken();
    }
    console.log("\n" + "=".repeat(50) + "\n");

    // Reiniciamos los flujos de datos para el Parser (Análisis Sintáctico)
    const chars = new antlr4.InputStream(input);
    const lexer = new CLiteLexer(chars);
    const tokens = new antlr4.CommonTokenStream(lexer);
    const parser = new CLiteParser(tokens);

    // Conectamos nuestro capturador de errores personalizado
    const escuchadorErrores = new ErrorInterprete();
    parser.removeErrorListeners();
    parser.addErrorListener(escuchadorErrores);

    // Ejecutamos el árbol desde la regla inicial de tu gramática: 'programa'
    const tree = parser.programa();

    // -----------------------------------------------------------------
    // REQUISITO 1: Informar si la entrada es correcta o contiene errores
    // -----------------------------------------------------------------
    console.log("=== 1. ANÁLISIS LÉXICO Y SINTÁCTICO ===");
    if (escuchadorErrores.errores.length > 0) {
        console.log("❌ Código incorrecto. Se detectaron los siguientes errores:");
        escuchadorErrores.errores.forEach(err => console.log(`  > ${err}`));
        console.log("\n" + "=".repeat(50) + "\n");
        return; // Frenamos la ejecución si hay errores sintácticos
    } else {
        console.log("✨ ¡El código fuente es correcto y no contiene errores sintácticos!\n");
    }

    // -----------------------------------------------------------------
    // REQUISITO 3: Árbol de análisis sintáctico (Formato texto)
    // -----------------------------------------------------------------
    console.log("=== 3. ÁRBOL DE ANÁLISIS SINTÁCTICO CONCRETO ===");
    console.log(tree.toStringTree(parser.ruleNames, parser));
    console.log("\n" + "=".repeat(50) + "\n");

    // -----------------------------------------------------------------
    // REQUISITO 4: Interpretación (Traducir a JavaScript y ejecutar)
    // -----------------------------------------------------------------
    console.log("=== 4. INTERPRETACIÓN Y TRADUCCIÓN A JAVASCRIPT ===");
    try {
        const codigoTraducido = traducirAJS(input);
        console.log("--- Código JavaScript Generado ---");
        console.log(codigoTraducido);
        console.log("----------------------------------");
        
        console.log("Resultado de la ejecución del intérprete:");
        // Ejecutamos dinámicamente el string traducido usando eval()
        const resultadoFinal = eval(codigoTraducido);
        console.log(`> Retorno de la función: ${resultadoFinal}`);
    } catch (error) {
        console.log("Error al intentar interpretar el código:", error.message);
    }
}

// Función auxiliar para traducir la sintaxis reducida de C a JavaScript ejecutable
function traducirAJS(codigoC) {
    let js = codigoC;
    
    // 1. Reemplazar tipos de datos de funciones (int, float, char) por 'function'
    js = js.replace(/\b(int|float|char)\s+(\w+)\s*\(/g, 'function $2(');
    
    // 2. Limpiar los tipos de datos dentro de los parámetros de la función
    // Ejemplo: (int a, float b) -> (a, b)
    js = js.replace(/\(([^)]*)\)/g, function(match, parametros) {
        if (!parametros.trim()) return "()";
        const limpios = parametros.split(',')
                                  .map(p => p.trim().replace(/\b(int|float|char)\s+/, ''))
                                  .join(', ');
        return `(${limpios})`;
    });
    
    // 3. Buscar el nombre de la función para auto-invocarla al final y probar el return
    const matchFuncion = codigoC.match(/\b(int|float|char)\s+(\w+)\s*\(/);
    if (matchFuncion && matchFuncion[2]) {
        const nombreFuncion = matchFuncion[2];
        // Le pasamos valores por defecto (5 y 2) por si la función pide parámetros numéricos
        js += `\n${nombreFuncion}(5, 2);`; 
    }
    
    return js;
}

// Ejecutar el analizador usando el archivo input.txt requerido
procesarAnalizador('input.txt');