import type { ValidationIssue } from '../../types/validationIssue'
import { formatDate, severityTone, statusTone } from '../../utils/formatting'
import { Badge } from '../ui/Badge'

interface IssueTableProps {
  issues: ValidationIssue[]
}

export const IssueTable = ({ issues }: IssueTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-y-3">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-[0.24em] text-slate-500">
            <th className="pb-2 pr-4 font-medium">Issue</th>
            <th className="pb-2 pr-4 font-medium">Severity</th>
            <th className="pb-2 pr-4 font-medium">Priority</th>
            <th className="pb-2 pr-4 font-medium">Owner</th>
            <th className="pb-2 pr-4 font-medium">Test phase</th>
            <th className="pb-2 pr-4 font-medium">Retest date</th>
            <th className="pb-2 pr-4 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {issues.map((issue) => (
            <tr key={issue.issueId} className="rounded-[22px] border border-white/10 bg-white/5">
              <td className="rounded-l-[20px] px-4 py-4">
                <p className="text-sm font-medium text-white">{issue.issueTitle}</p>
                <p className="mt-2 max-w-[320px] text-sm leading-6 text-slate-400">{issue.launchImpact}</p>
              </td>
              <td className="px-4 py-4">
                <Badge label={issue.severity} tone={severityTone[issue.severity]} />
              </td>
              <td className="px-4 py-4 text-sm text-white">{issue.triagePriorityScore}</td>
              <td className="px-4 py-4 text-sm text-slate-300">{issue.owner}</td>
              <td className="px-4 py-4 text-sm text-slate-300">{issue.testPhase}</td>
              <td className="px-4 py-4 text-sm text-slate-300">{formatDate(issue.targetRetestDate)}</td>
              <td className="rounded-r-[20px] px-4 py-4">
                <Badge label={issue.status} tone={statusTone[issue.status]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
