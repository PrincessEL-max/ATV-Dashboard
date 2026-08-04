import type { Config } from "@netlify/functions";
import { db } from "../../db/index.js";
import { units, transactions, queue } from "../../db/schema.js";

function toUnitRow(u: any) {
  return {
    id: u.id,
    name: u.name,
    status: u.status,
    sessionCustomerName: u.session ? u.session.customerName : null,
    sessionSessions: u.session ? u.session.sessions : null,
    sessionStartTime: u.session ? u.session.startTime : null,
    sessionEndTime: u.session ? u.session.endTime : null,
  };
}

function fromUnitRow(row: any) {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    session:
      row.sessionStartTime != null
        ? {
            customerName: row.sessionCustomerName,
            sessions: row.sessionSessions,
            startTime: row.sessionStartTime,
            endTime: row.sessionEndTime,
          }
        : null,
  };
}

export default async (req: Request) => {
  if (req.method === "GET") {
    const [unitRows, transactionRows, queueRows] = await Promise.all([
      db.select().from(units),
      db.select().from(transactions),
      db.select().from(queue),
    ]);

    return Response.json({
      units: unitRows.map(fromUnitRow),
      transactions: transactionRows.map((t) => ({
        id: t.id,
        unitId: t.unitId,
        unitName: t.unitName,
        customerName: t.customerName,
        sessions: t.sessions,
        amount: t.amount,
        startTime: t.startTime,
      })),
      queue: queueRows.map((q) => ({ id: q.id, name: q.name, addedTime: q.addedTime })),
    });
  }

  if (req.method === "POST") {
    const body = await req.json();
    const newUnits = Array.isArray(body.units) ? body.units : [];
    const newTransactions = Array.isArray(body.transactions) ? body.transactions : [];
    const newQueue = Array.isArray(body.queue) ? body.queue : [];

    await db.delete(units);
    await db.delete(transactions);
    await db.delete(queue);
    if (newUnits.length) await db.insert(units).values(newUnits.map(toUnitRow));
    if (newTransactions.length) await db.insert(transactions).values(newTransactions);
    if (newQueue.length) await db.insert(queue).values(newQueue);

    return Response.json({ ok: true });
  }

  return new Response("Method not allowed", { status: 405 });
};

export const config: Config = {
  path: "/api/dashboard-state",
};
