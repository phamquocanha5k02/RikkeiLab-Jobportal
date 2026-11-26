export const statusMap = {
  submitted: { key: 'submitted', label: 'Đã nộp' },
  pending: { key: 'reviewing', label: 'Đang xem xét' },
  reviewing: { key: 'reviewing', label: 'Đang xem xét' },
  shortlisted: { key: 'interview', label: 'Phỏng vấn' },
  interview: { key: 'interview', label: 'Phỏng vấn' },
  accepted: { key: 'approved', label: 'Đã duyệt' },
  approved: { key: 'approved', label: 'Đã duyệt' },
  active: { key: 'approved', label: 'Đã duyệt' },
  rejected: { key: 'rejected', label: 'Từ chối' },
  declined: { key: 'rejected', label: 'Từ chối' },
}
export const applicationStatusKeys = ['submitted', 'reviewing', 'interview', 'approved', 'rejected']

export function getStatus(value) {
  return statusMap[String(value ?? '').toLowerCase()] ?? statusMap.submitted
}

export function statusLabel(value) {
  return getStatus(value).label
}
