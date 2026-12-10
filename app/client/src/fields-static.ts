// GENERADO por gen-fields.ts — no editar a mano.
// Campos de petición de cada acción, pregenerados desde los esquemas
// del servidor para que el cliente autónomo compile sin cargar el
// servidor ni el SDK de la plataforma de espacios (ver fields.ts).
export const FIELDS = {
  "listProjects": {},
  "createProject": {
    "name": {
      "name": "name",
      "minLength": 1,
      "required": true,
      "maxLength": 120
    },
    "org": {
      "name": "org",
      "maxLength": 160
    },
    "description": {
      "name": "description",
      "maxLength": 600
    },
    "standardId": {
      "name": "standardId"
    }
  },
  "updateProject": {
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "name": {
      "name": "name",
      "minLength": 1,
      "required": true,
      "maxLength": 120
    },
    "org": {
      "name": "org",
      "maxLength": 160
    },
    "description": {
      "name": "description",
      "maxLength": 600
    }
  },
  "getProgress": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "saveCheckItem": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "itemIndex": {
      "name": "itemIndex",
      "type": "number",
      "step": 1,
      "required": true,
      "min": 0,
      "max": 60
    },
    "checked": {
      "name": "checked"
    }
  },
  "saveGuideProgress": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "itemKey": {
      "name": "itemKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "status": {
      "name": "status"
    },
    "note": {
      "name": "note",
      "maxLength": 5000
    },
    "how": {
      "name": "how",
      "maxLength": 5000
    },
    "support": {
      "name": "support",
      "maxLength": 5000
    }
  },
  "uploadAttachment": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "scope": {
      "name": "scope"
    },
    "refKey": {
      "name": "refKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "name": {
      "name": "name",
      "maxLength": 200
    },
    "dataBase64": {
      "name": "dataBase64",
      "minLength": 1,
      "required": true,
      "maxLength": 14000000
    },
    "mimeType": {
      "name": "mimeType",
      "minLength": 1,
      "required": true,
      "maxLength": 100
    }
  },
  "deleteAttachment": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "saveCharProgress": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "productId": {
      "name": "productId",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "status": {
      "name": "status"
    },
    "myText": {
      "name": "myText",
      "maxLength": 20000
    },
    "note": {
      "name": "note",
      "maxLength": 5000
    },
    "origin": {
      "name": "origin"
    }
  },
  "checkDuplicates": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "myText": {
      "name": "myText",
      "maxLength": 20000
    }
  },
  "listCharHistory": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    }
  },
  "restoreCharVersion": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "historyId": {
      "name": "historyId",
      "type": "number",
      "step": 1,
      "required": true,
      "min": 1
    }
  },
  "runHistoryProofCycle": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "charKey": {
      "name": "charKey",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    }
  },
  "saveProductText": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "productId": {
      "name": "productId",
      "minLength": 1,
      "required": true,
      "maxLength": 16
    },
    "myText": {
      "name": "myText",
      "maxLength": 40000
    }
  },
  "loadBaseA": {},
  "loadBaseB": {},
  "applyEnsamble11": {},
  "checkSpelling": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "items": {
      "charKey": {
        "name": "charKey",
        "minLength": 1,
        "maxLength": 16
      },
      "text": {
        "name": "text",
        "maxLength": 20000
      }
    }
  },
  "addSpellWhitelistWord": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "word": {
      "name": "word",
      "minLength": 1,
      "required": true,
      "maxLength": 60
    }
  },
  "getPreferences": {},
  "seedDevCopy": {},
  "setTheme": {
    "theme": {
      "name": "theme"
    }
  },
  "listStyleProfiles": {},
  "createStyleProfile": {
    "name": {
      "name": "name",
      "minLength": 1,
      "required": true,
      "maxLength": 80
    },
    "config": {
      "headerName": {
        "name": "headerName",
        "maxLength": 80
      },
      "headerRole": {
        "name": "headerRole",
        "maxLength": 80
      },
      "coverLine1": {
        "name": "coverLine1",
        "maxLength": 60
      },
      "coverLine2": {
        "name": "coverLine2",
        "maxLength": 60
      },
      "footerText": {
        "name": "footerText",
        "maxLength": 140
      },
      "showMonogram": {
        "name": "showMonogram"
      },
      "colors": {
        "accent": {
          "name": "accent"
        },
        "principal": {
          "name": "principal"
        },
        "ink": {
          "name": "ink"
        },
        "muted": {
          "name": "muted"
        },
        "line": {
          "name": "line"
        },
        "surface": {
          "name": "surface"
        },
        "zebra": {
          "name": "zebra"
        }
      },
      "bodyFont": {
        "name": "bodyFont"
      },
      "sizes": {
        "body": {
          "name": "body",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "bodyLeading": {
          "name": "bodyLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "quote": {
          "name": "quote",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "quoteLeading": {
          "name": "quoteLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "heading": {
          "name": "heading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 12,
          "max": 30
        },
        "headingLeading": {
          "name": "headingLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 14,
          "max": 40
        },
        "sub1": {
          "name": "sub1",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 24
        },
        "sub2": {
          "name": "sub2",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 24
        },
        "sub3": {
          "name": "sub3",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 9,
          "max": 22
        },
        "tableHead": {
          "name": "tableHead",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 6,
          "max": 14
        },
        "tableHeadLeading": {
          "name": "tableHeadLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 20
        },
        "tableBody": {
          "name": "tableBody",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "tableLeading": {
          "name": "tableLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "codeCell": {
          "name": "codeCell",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 7,
          "max": 14
        }
      },
      "margins": {
        "left": {
          "name": "left",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 36,
          "max": 110
        },
        "right": {
          "name": "right",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 36,
          "max": 110
        },
        "top": {
          "name": "top",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 56,
          "max": 110
        },
        "bottom": {
          "name": "bottom",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 48,
          "max": 110
        }
      },
      "spacing": {
        "paragraphAfter": {
          "name": "paragraphAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "subtitleBefore": {
          "name": "subtitleBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "subtitleAfter": {
          "name": "subtitleAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "leadInAfter": {
          "name": "leadInAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "tableBefore": {
          "name": "tableBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "tableAfter": {
          "name": "tableAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "figureBefore": {
          "name": "figureBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "figureAfter": {
          "name": "figureAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "listAfter": {
          "name": "listAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        }
      }
    }
  },
  "updateStyleProfile": {
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "name": {
      "name": "name",
      "minLength": 1,
      "required": true,
      "maxLength": 80
    },
    "config": {
      "headerName": {
        "name": "headerName",
        "maxLength": 80
      },
      "headerRole": {
        "name": "headerRole",
        "maxLength": 80
      },
      "coverLine1": {
        "name": "coverLine1",
        "maxLength": 60
      },
      "coverLine2": {
        "name": "coverLine2",
        "maxLength": 60
      },
      "footerText": {
        "name": "footerText",
        "maxLength": 140
      },
      "showMonogram": {
        "name": "showMonogram"
      },
      "colors": {
        "accent": {
          "name": "accent"
        },
        "principal": {
          "name": "principal"
        },
        "ink": {
          "name": "ink"
        },
        "muted": {
          "name": "muted"
        },
        "line": {
          "name": "line"
        },
        "surface": {
          "name": "surface"
        },
        "zebra": {
          "name": "zebra"
        }
      },
      "bodyFont": {
        "name": "bodyFont"
      },
      "sizes": {
        "body": {
          "name": "body",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "bodyLeading": {
          "name": "bodyLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "quote": {
          "name": "quote",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "quoteLeading": {
          "name": "quoteLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "heading": {
          "name": "heading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 12,
          "max": 30
        },
        "headingLeading": {
          "name": "headingLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 14,
          "max": 40
        },
        "sub1": {
          "name": "sub1",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 24
        },
        "sub2": {
          "name": "sub2",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 24
        },
        "sub3": {
          "name": "sub3",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 9,
          "max": 22
        },
        "tableHead": {
          "name": "tableHead",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 6,
          "max": 14
        },
        "tableHeadLeading": {
          "name": "tableHeadLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 20
        },
        "tableBody": {
          "name": "tableBody",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 8,
          "max": 16
        },
        "tableLeading": {
          "name": "tableLeading",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 10,
          "max": 26
        },
        "codeCell": {
          "name": "codeCell",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 7,
          "max": 14
        }
      },
      "margins": {
        "left": {
          "name": "left",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 36,
          "max": 110
        },
        "right": {
          "name": "right",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 36,
          "max": 110
        },
        "top": {
          "name": "top",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 56,
          "max": 110
        },
        "bottom": {
          "name": "bottom",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 48,
          "max": 110
        }
      },
      "spacing": {
        "paragraphAfter": {
          "name": "paragraphAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "subtitleBefore": {
          "name": "subtitleBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "subtitleAfter": {
          "name": "subtitleAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "leadInAfter": {
          "name": "leadInAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "tableBefore": {
          "name": "tableBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "tableAfter": {
          "name": "tableAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "figureBefore": {
          "name": "figureBefore",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "figureAfter": {
          "name": "figureAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        },
        "listAfter": {
          "name": "listAfter",
          "type": "number",
          "step": "any",
          "required": true,
          "min": 0,
          "max": 24
        }
      }
    }
  },
  "duplicateStyleProfile": {
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "deleteProject": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "deleteStyleProfile": {
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "restoreStyleProfile": {
    "id": {
      "name": "id",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "setProjectProfile": {
    "projectId": {
      "name": "projectId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    },
    "profileId": {
      "name": "profileId",
      "minLength": 1,
      "required": true,
      "maxLength": 64
    }
  },
  "getDistributionStatus": {}
} as const;
