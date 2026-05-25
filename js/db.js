// 简单的本地存储数据库
class DB {
  constructor() {
    this.data = JSON.parse(localStorage.getItem('piggy_db')) || {
      reimbursements: []
    };
  }

  save() {
    localStorage.setItem('piggy_db', JSON.stringify(this.data));
  }

  addReimbursement(item) {
    const id = Date.now().toString();
    this.data.reimbursements.push({
      id,
      ...item,
      createdAt: new Date().toLocaleString('zh-CN')
    });
    this.save();
    return id;
  }

  getReimbursements(status = null) {
    if (status) {
      return this.data.reimbursements.filter(r => r.status === status);
    }
    return this.data.reimbursements;
  }

  getReimbursementById(id) {
    return this.data.reimbursements.find(r => r.id === id);
  }

  updateReimbursement(id, updates) {
    const item = this.getReimbursementById(id);
    if (item) {
      Object.assign(item, updates);
      this.save();
    }
  }
}

const db = new DB();
