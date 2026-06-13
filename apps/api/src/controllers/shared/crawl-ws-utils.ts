import { WebSocket } from "ws";

type ErrorMessage = {
  type: "error";
  error: string;
};

type CatchupMessage = {
  type: "catchup";
  data: any;
};

type DocumentMessage = {
  type: "document";
  data: any;
};

type DoneMessage = { type: "done" };

export type Message = ErrorMessage | CatchupMessage | DoneMessage | DocumentMessage;

export function send(ws: WebSocket, msg: Message) {
  if (ws.readyState === 1) {
    return new Promise((resolve, reject) => {
      ws.send(JSON.stringify(msg), err => {
        if (err) reject(err);
        else resolve(null);
      });
    });
  }
}

export function close(ws: WebSocket, code: number, msg: Message) {
  if (ws.readyState <= 1) {
    ws.close(code, JSON.stringify(msg));
  }
}
