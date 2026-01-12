const Alexa = require('ask-sdk-core');
const { GoogleGenerativeAI } = require("@google/generative-ai");

// --- CONFIGURACIÓN DE GEMINI ---
// Pega tu API KEY aquí abajo entre las comillas
const GEMINI_API_KEY = "AIzaSyA_IlnOa3QFt5LK_d1c4KhYBVa5q34M85s"; 

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro"});

// 1. Cuando abres la skill ("Alexa, abre mi gemini")
const LaunchRequestHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'LaunchRequest';
    },
    handle(handlerInput) {
        const speakOutput = 'Hola, soy la inteligencia de Gemini. ¿Qué quieres preguntarme?';
        return handlerInput.responseBuilder
            .speak(speakOutput)
            .reprompt(speakOutput)
            .getResponse();
    }
};

// 2. Cuando haces la pregunta ("PreguntaIntent")
const PreguntaIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'PreguntaIntent';
    },
    async handle(handlerInput) {
        let speakOutput = '';
        
        // Capturamos lo que dijiste en el slot "pregunta"
        const preguntaUsuario = Alexa.getSlotValue(handlerInput.requestEnvelope, 'pregunta');

        try {
            // Le enviamos la pregunta a Gemini
            const result = await model.generateContent(preguntaUsuario);
            const response = await result.response;
            const text = response.text();
            
            speakOutput = text;
            
        } catch (error) {
            console.error(error);
            speakOutput = 'Lo siento, tuve un problema conectando con Gemini. Intenta de nuevo.';
        }

        return handlerInput.responseBuilder
            .speak(speakOutput)
            .reprompt('¿Quieres saber algo más?') // Espera otra pregunta
            .getResponse();
    }
};

// Manejadores básicos de ayuda y cancelación
const HelpIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent';
    },
    handle(handlerInput) {
        const speakOutput = 'Puedes preguntarme cualquier cosa. ¿Qué necesitas?';
        return handlerInput.responseBuilder.speak(speakOutput).reprompt(speakOutput).getResponse();
    }
};

const CancelAndStopIntentHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
            && (Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.CancelIntent'
                || Alexa.getIntentName(handlerInput.requestEnvelope) === 'AMAZON.StopIntent');
    },
    handle(handlerInput) {
        const speakOutput = 'Hasta luego.';
        return handlerInput.responseBuilder.speak(speakOutput).getResponse();
    }
};

const SessionEndedRequestHandler = {
    canHandle(handlerInput) {
        return Alexa.getRequestType(handlerInput.requestEnvelope) === 'SessionEndedRequest';
    },
    handle(handlerInput) {
        return handlerInput.responseBuilder.getResponse();
    }
};

// Capturador de errores (por si algo falla internamente)
const ErrorHandler = {
    canHandle() {
        return true;
    },
    handle(handlerInput, error) {
        console.log(`Error: ${JSON.stringify(error)}`);
        const speakOutput = 'Lo siento, tuve un error procesando tu respuesta.';
        return handlerInput.responseBuilder
            .speak(speakOutput)
            .reprompt(speakOutput)
            .getResponse();
    }
};

// Registramos todos los manejadores
exports.handler = Alexa.SkillBuilders.custom()
    .addRequestHandlers(
        LaunchRequestHandler,
        PreguntaIntentHandler,
        HelpIntentHandler,
        CancelAndStopIntentHandler,
        SessionEndedRequestHandler
    )
    .addErrorHandlers(ErrorHandler)
    .lambda();