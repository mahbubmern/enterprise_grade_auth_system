
import AuditLog from "../models/auditLogSchema.js";

class AuditLogRepository {
 async create(auditData, session = null) {
   const options = session ? { session } : {};

   const [auditLog] = await AuditLog.create(
     [auditData],
     options
   );

   return auditLog;
 }
}

export default new AuditLogRepository();
