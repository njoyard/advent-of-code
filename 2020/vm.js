class VMState {
  static ops = {
    nop: { exec: (state, arg) => {} },
    acc: {
      exec: (state, arg) => {
        state.acc += arg
      }
    },
    jmp: {
      exec: (state, arg) => {
        state.pc += arg - 1
      }
    }
  }

  static parse(program) {
    return new VMState(
      program.map((instr) => {
        let m = instr.match(/^(nop|jmp|acc) ([+-]\d+)/)

        if (!m) {
          throw new Error(`Cannot parse: ${instr}`)
        }

        let [, op, arg] = m

        if (!VMState.ops[op]) {
          throw new Error(`Illegal instruction: ${instr}`)
        }

        return Object.assign({ op, arg: Number(arg) }, VMState.ops[op])
      })
    )
  }

  static loops(program) {
    let vm = VMState.parse(program)

    try {
      vm.run()
      return false
    } catch (e) {
      if (e.message === 'Loop detected') {
        return true
      } else {
        throw e
      }
    }
  }

  constructor(instructions) {
    this.program = instructions
    this.reset()
  }

  reset() {
    this.pc = 0
    this.stp = 0
    this.acc = 0

    this.program.forEach((instr) => {
      instr.trace = []
    })
  }

  step(allowLoop = false) {
    this.stp++
    let instr = this.program[this.pc]

    if (!instr) {
      throw new Error(`Illegal PC value`)
    }

    instr.trace.push(this.stp)

    if (!allowLoop && instr.trace.length > 1) {
      throw new Error(`Loop detected`)
    }

    instr.exec(this, instr.arg)
    this.pc++
  }

  run(options) {
    let { allowLoop, maxStep } = Object.assign(
      { allowLoop: false, maxStep: Infinity },
      options
    )

    while (this.stp < maxStep) {
      try {
        this.step(allowLoop)
      } catch (e) {
        if (
          e.message === 'Illegal PC value' &&
          this.pc === this.program.length
        ) {
          return
        } else {
          throw e
        }
      }
    }
  }

  get miniDump() {
    return { pc: this.pc, acc: this.acc, stp: this.stp }
  }
}
