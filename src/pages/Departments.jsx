import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Modal, FormGroup, Alert, Badge, Loading, SectionLabel } from '../components/UI'

export default function Departments() {
  const [depts, setDepts] = useState([])
  const [sections, setSections] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ code: '', name: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { load() }, [])

  async function load() {
    const [{ data: d }, { data: s }] = await Promise.all([
      supabase.from('departments').select('*').order('code'),
      supabase.from('sections').select('dept_code,year,name'),
    ])
    setDepts(d || [])
    setSections(s || [])
    setLoading(false)
  }

  async function save() {
    const code = form.code.trim().toUpperCase()
    const name = form.name.trim()
    if (!code || !name) { setError('Fill all fields'); return }
    setSaving(true)
    const { error } = await supabase.from('departments').insert({ code, name })
    if (error) { setError(error.message); setSaving(false); return }
    setModal(false)
    setForm({ code: '', name: '' })
    setError('')
    load()
    setSaving(false)
  }

  async function deleteDept(code) {
    if (!confirm(`Delete department ${code} and all its data?`)) return
    await supabase.from('departments').delete().eq('code', code)
    load()
  }

  if (loading) return <Loading />

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 600, color: '#e8eaf0' }}>Departments</div>
          <div style={{ fontSize: 13, color: '#8892a4', marginTop: 2 }}>{depts.length} departments configured</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>+ Add Department</button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid #2a3347' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr>
                {['Code', 'Department Name', 'I Year', 'II Year', 'III Year', 'IV Year', 'Actions'].map(h => (
                  <th key={h} style={{ background: '#1e2535', padding: '10px 12px', textAlign: 'left', fontWeight: 500, color: '#8892a4', borderBottom: '1px solid #2a3347', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {depts.map(d => (
                <tr key={d.code} style={{ borderBottom: '1px solid #2a3347' }}>
                  <td style={{ padding: '10px 12px' }}><span className="tag">{d.code}</span></td>
                  <td style={{ padding: '10px 12px', fontWeight: 500 }}>{d.name}</td>
                  {['I Year', 'II Year', 'III Year', 'IV Year'].map(yr => {
                    const secs = sections.filter(s => s.dept_code === d.code && s.year === yr)
                    return (
                      <td key={yr} style={{ padding: '10px 12px' }}>
                        {secs.length ? secs.map(s => <Badge key={s.name} variant="blue" className="mr-1">{s.name}</Badge>) : <span style={{ color: '#4a5568' }}>—</span>}
                      </td>
                    )
                  })}
                  <td style={{ padding: '10px 12px' }}>
                    <button className="btn btn-danger btn-sm" onClick={() => deleteDept(d.code)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!depts.length && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#4a5568' }}>No departments added yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modal} onClose={() => { setModal(false); setError('') }} title="Add Department"
        footer={<>
          <button className="btn" onClick={() => { setModal(false); setError('') }}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Adding...' : 'Add Department'}</button>
        </>}
      >
        {error && <Alert variant="error">{error}</Alert>}
        <FormGroup label="Department Code" hint="Short unique code e.g. CSE, ECE, MECH">
          <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. CSE" maxLength={8} />
        </FormGroup>
        <FormGroup label="Full Department Name">
          <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Computer Science & Engineering" />
        </FormGroup>
        <Alert variant="info">After adding, go to Sections to configure which years and sections this department has.</Alert>
      </Modal>
    </div>
  )
}
