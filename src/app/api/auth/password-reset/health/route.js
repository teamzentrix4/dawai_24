import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  passwordResetEnvironmentStatus,
  resetMailConfigIssues,
  safePasswordResetError,
} from "@/lib/passwordReset";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const requiredVariables = passwordResetEnvironmentStatus();
  const smtpConfigurationValid = resetMailConfigIssues().length === 0;
  let databaseConnected = false;

  try {
    await db.passwordResetChallenge.count();
    databaseConnected = true;
  } catch (error) {
    console.error("Password reset health database check failed", safePasswordResetError(error));
  }

  const healthy = smtpConfigurationValid && databaseConnected;
  return NextResponse.json(
    {
      runtime: "nodejs",
      requiredVariables,
      smtpConfigurationValid,
      databaseConnected,
    },
    {
      status: healthy ? 200 : 503,
      headers: { "Cache-Control": "no-store, max-age=0" },
    },
  );
}
