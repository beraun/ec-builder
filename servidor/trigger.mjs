// Trigger PreSignUp de Cognito del Constructor de expedientes.
//
// La inscripción es SOLO por invitación: el correo debe existir en la
// lista de invitados, guardada en la MISMA tabla DynamoDB del backend
// como un renglón con pk = "ALLOWLIST" y sk = <correo en minúsculas>.
// Si el correo no está, el registro se rechaza con un mensaje claro
// en español (Cognito lo muestra tal cual en su interfaz hospedada).
// Estar en la lista no sustituye la verificación del correo: en el
// alta propia el servicio confirma la cuenta con su código, y en el
// alta con proveedor externo (Google) se exige que el proveedor haya
// verificado el correo antes de confirmarla aquí.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

const TABLE_NAME = process.env.TABLE_NAME ?? "constructor";

const doc = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  removeUndefinedValues: true,
});

export const handler = async (event) => {
  const email = (event?.request?.userAttributes?.email ?? "")
    .trim()
    .toLowerCase();
  if (!email) {
    throw new Error(
      "No pudimos leer el correo de tu registro. Inténtalo de nuevo.",
    );
  }
  const found = await doc.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { pk: "ALLOWLIST", sk: email },
    }),
  );
  if (!found.Item) {
    throw new Error(
      "Este correo no está en la lista de invitados del Constructor de expedientes. Pide tu invitación a quien te compartió la herramienta.",
    );
  }
  // Estar en la lista de invitados NO prueba que el buzón sea tuyo:
  // la verificación de titularidad se conserva.
  event.response = event.response ?? {};
  if (event.triggerSource === "PreSignUp_ExternalProvider") {
    // En un alta federada (p. ej. Google) el proveedor ya verificó el
    // correo; se exige esa constancia y solo entonces se confirma la
    // cuenta, porque ese flujo no tiene paso propio de confirmación.
    const verified = event?.request?.userAttributes?.email_verified;
    if (verified !== "true" && verified !== true) {
      throw new Error(
        "Tu proveedor no confirmó la verificación de tu correo. Inténtalo de nuevo.",
      );
    }
    event.response.autoConfirmUser = true;
    event.response.autoVerifyEmail = true;
  }
  // En un alta propia (correo y contraseña) no se toca la respuesta:
  // el servicio envía su código y el correo queda verificado por la
  // vía normal antes de que la cuenta pueda usarse.
  return event;
};
