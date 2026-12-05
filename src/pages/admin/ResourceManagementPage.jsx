import { useState } from 'react'
import { Card } from '../../components/common/Card'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { PageHeader } from '../../components/common/PageHeader'
import { INITIAL_RESOURCES } from '../../data/workspaceData'

export function ResourceManagementPage() {
  const [resources, setResources] = useState(INITIAL_RESOURCES)

  function toggleVerify(id) {
    setResources((prev) =>
      prev.map((res) =>
        res.id === id
          ? {
              ...res,
              status: res.status === 'Verified' ? 'Pending' : 'Verified',
            }
          : res,
      ),
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Academic Repository · Sample Data"
        title="Resource Management"
        description="Verify student-contributed lecture notes, past papers, and lab manuals."
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-400/12 bg-[#141C2B] text-[#76839B]">
                <th className="px-5 py-3.5 font-medium">Resource</th>
                <th className="px-5 py-3.5 font-medium">Department</th>
                <th className="px-5 py-3.5 font-medium">Type</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400/10">
              {resources.map((res) => (
                <tr key={res.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-[#F1F3F8]">{res.title}</div>
                    <div className="font-mono text-[11px] text-[#76839B]">
                      {res.author} · {res.updated}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[#A3AEC2]">
                    {res.department} ({res.semester})
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone="violet">{res.type}</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={res.status === 'Verified' ? 'cyan' : 'pink'}>
                      {res.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => toggleVerify(res.id)}
                    >
                      {res.status === 'Verified' ? 'Revoke' : 'Verify'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
