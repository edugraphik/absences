const CLASSES = [
  'Salle 2',
  'Salle 5',
  'Salle 6',
  'Salle 7',
  'Salle 8',
  'Salle 9',
  'Salle 10',
  'Salle 11',
  'Salle 12',
  'Salle 13',
  'Salle 14',
  'Salle 16',
  'Salle 18',
  'Nuage',
  'Soleil',
  'Arc-en-ciel',
  'Lune',
  'Étoile'
]
const MOTIFS = {
  M: 'Maladie',
  RDV: 'Rendez-vous médical',
  F: 'Familial',
  A: 'Autre'
}
let absences = []
const PASSWORD = '2025'

function pad (n) {
  return n < 10 ? '0' + n : n
}
function todayFR () {
  const d = new Date()
  return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear()
}

document.addEventListener('DOMContentLoaded', function () {
  // Login logic
  const loginForm = document.getElementById('login-form')
  const loginContainer = document.getElementById('login-container')
  const appContainer = document.getElementById('app-container')
  loginForm.onsubmit = function (e) {
    e.preventDefault()
    const pw = document.getElementById('password').value
    if (pw === PASSWORD) {
      loginContainer.style.display = 'none'
      appContainer.style.display = ''
    } else {
      document.getElementById('login-error').textContent =
        'Mot de passe incorrect'
      document.getElementById('password').value = ''
    }
  }

  // Remplir les classes
  const classeSelect = document.getElementById('classe')
  CLASSES.forEach(c => {
    const opt = document.createElement('option')
    opt.value = c
    opt.textContent = c
    classeSelect.appendChild(opt)
  })
  document.getElementById('date').value = todayFR()

  // Charger les absences sauvegardées
  const saved = localStorage.getItem('absences')
  if (saved) {
    try {
      absences = JSON.parse(saved)
    } catch (e) {
      absences = []
    }
  }

  // Ajout absence
  document.getElementById('absence-form').onsubmit = function (e) {
    e.preventDefault()
    const absence = {
      date: document.getElementById('date').value,
      nom: document.getElementById('nom').value,
      prenom: document.getElementById('prenom').value,
      classe: document.getElementById('classe').value,
      motif: document.getElementById('motif').value,
      justifie: document.getElementById('justifie').value,
      remarques: document.getElementById('remarques').value
    }
    absences.push(absence)
    localStorage.setItem('absences', JSON.stringify(absences))
    renderTable()
    this.reset()
    document.getElementById('date').value = todayFR()
  }

  // Rendu tableau
  function parseDateFR (dateStr) {
    // JJ/MM/AAAA
    const [d, m, y] = dateStr.split('/')
    return new Date(`${y}-${m}-${d}`)
  }

  function renderTable () {
    const tbody = document.querySelector('#absences-table tbody')
    tbody.innerHTML = ''
    // Filtre par mois sélectionné
    const moisSelect = document.getElementById('mois-export')
    const mois = moisSelect ? moisSelect.value : ''
    // Tri décroissant par date
    const sorted = absences
      .slice()
      .filter(a => !mois || a.date.split('/')[1] === mois)
      .sort((a, b) => parseDateFR(b.date) - parseDateFR(a.date))
    sorted.forEach((a, i) => {
      const tr = document.createElement('tr')
      if (a.justifie === 'N') tr.classList.add('unjustified')
      tr.innerHTML = `
        <td>${a.date}</td>
        <td>${a.nom}</td>
        <td>${a.prenom}</td>
        <td>${a.classe}</td>
        <td>${a.motif} - ${MOTIFS[a.motif]}</td>
        <td>${a.justifie === 'O' ? 'Oui' : 'Non'}</td>
        <td>${a.remarques}</td>
        <td class="actions">
          <button class="delete-btn" onclick="deleteAbsence(${absences.indexOf(
            a
          )})">🗑️</button>
        </td>
      `
      tbody.appendChild(tr)
    })
  }
  window.deleteAbsence = function (idx) {
    absences.splice(idx, 1)
    localStorage.setItem('absences', JSON.stringify(absences))
    renderTable()
  }

  // Export Excel
  document.getElementById('export-btn').onclick = function () {
    const mois = document.getElementById('mois-export').value
    let moisLabel = ''
    if (mois) {
      const moisNoms = {
        '01': 'Janvier',
        '02': 'Février',
        '03': 'Mars',
        '04': 'Avril',
        '05': 'Mai',
        '06': 'Juin',
        '07': 'Juillet',
        '08': 'Août',
        '09': 'Septembre',
        10: 'Octobre',
        11: 'Novembre',
        12: 'Décembre'
      }
      moisLabel = moisNoms[mois] || mois
    }
    const ws_data = []
    if (moisLabel) {
      ws_data.push([`Mois exporté : ${moisLabel}`])
      ws_data.push([])
    }
    ws_data.push([
      'Date',
      'Nom',
      'Prénom',
      'Classe',
      'Motif',
      'Justifié',
      'Remarques'
    ])
    absences.forEach(a => {
      if (!mois || a.date.split('-')[1] === mois) {
        // si input type=date, format AAAA-MM-JJ
        ws_data.push([
          a.date,
          a.nom,
          a.prenom,
          a.classe,
          `${a.motif} - ${MOTIFS[a.motif]}`,
          a.justifie === 'O' ? 'Oui' : 'Non',
          a.remarques
        ])
      }
    })
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.aoa_to_sheet(ws_data)
    XLSX.utils.book_append_sheet(wb, ws, 'Absences')
    let fileName = 'absences'
    if (moisLabel) fileName += `_${moisLabel}`
    fileName += '.xlsx'
    XLSX.writeFile(wb, fileName)
  }

  // Mettre à jour le tableau quand le mois change
  const moisSelect = document.getElementById('mois-export')
  if (moisSelect) {
    moisSelect.addEventListener('change', renderTable)
  }

  renderTable()
})
