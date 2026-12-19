const populatedUser = (ref) =>
  ref && ref._id
    ? { id: ref._id.toString(), name: ref.name, email: ref.email }
    : null;

export const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

export const serializeIncident = (doc) => ({
  id: doc._id.toString(),
  title: doc.title,
  description: doc.description,
  service: doc.service,
  severity: doc.severity,
  status: doc.status,
  assignee: populatedUser(doc.assignee),
  reporter: populatedUser(doc.reporter),
  resolutionNotes: doc.resolutionNotes ?? null,
  resolvedAt: doc.resolvedAt ?? null,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

export const serializeLog = (log) => ({
  id: log._id.toString(),
  type: log.type,
  actor:
    log.actor && log.actor._id
      ? {
          id: log.actor._id.toString(),
          name: log.actor.name,
          role: log.actor.role,
        }
      : null,
  message: log.message,
  createdAt: log.createdAt,
});
