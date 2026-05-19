grammar CLite;

// --- REGLAS SINTÁCTICAS ---
programa: declaraciones EOF ;

declaraciones: declaracion
             | declaraciones declaracion
             ;

declaracion: tipo IDENTIFICADOR '(' parametros? ')' '{' cuerpo '}' ;

tipo: 'int'
    | 'float'
    | 'char'
    ;

parametros: parametro
          | parametros ',' parametro
          ;

parametro: tipo IDENTIFICADOR ;

cuerpo: instruccion
      | cuerpo instruccion
      ;

instruccion: retorno ;

retorno: 'return' expresion ';' ;

expresion: expresion '+' termino
         | expresion '-' termino
         | termino
         ;

termino: termino '*' factor
       | termino '/' factor
       | factor
       ;

factor: '(' expresion ')'
      | DIGITO+
      | IDENTIFICADOR
      ;

// --- REGLAS LÉXICAS ---
IDENTIFICADOR: LETRA (LETRA | DIGITO)* ;

fragment LETRA: [a-zA-Z] ;
fragment DIGITO: [0-8] ; // Tu imagen define dígito del '0' al '9', pero puedes usar la clase nativa:
// Si quieres apegarte estricto a tu foto:
// fragment DIGITO: '0'..'9' ;

WS: [ \t\r\n]+ -> skip ; // Ignora espacios en blanco, tabulaciones y saltos de línea