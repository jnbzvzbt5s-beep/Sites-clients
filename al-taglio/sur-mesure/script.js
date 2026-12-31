const APERCU = false, IMG = p => 'img/' + p + '.webp';
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));
;
const POSES = {"noms":["basilic","ail","anchois","champignon","cepes","jambon","olives","artichaut","scamorza","chevre","gorgonzola","ricotta","burrata","salami","wurstel","thon","oignon","crevette","courgette","aubergine","poivrons","cerises","saucisse","patates","romarin","copeaux","parme","roquette","mortadelle","pesto","bacon","saumon","moules","calamars","noix","truffe","carbonara","origan","poivre","pistache","rape"],"var":3,"cols":12,"lig":11,"poses":{"margherita":[[0,-0.01,-0.265,0.113,2.24,0],[0,0.009,0.621,0.113,6.26,1],[0,0.658,-0.039,0.125,5.86,2],[0,-0.527,0.368,0.126,2.7,0],[0,-0.54,-0.091,0.106,1.2,1],[0,0.207,0.159,0.143,4.14,2],[0,0.354,-0.484,0.113,3.38,0],[0,-0.159,0.143,0.135,2.04,1],[0,-0.004,-0.636,0.145,5.08,2]],"marinara":[[1,-0.5,-0.243,0.041,6.27,0],[1,0.343,0.474,0.039,1.02,1],[1,0.304,-0.618,0.034,1.96,2],[1,-0.259,0.317,0.033,2.27,0],[1,0.613,-0.132,0.034,2.74,1],[1,0.1,0.004,0.041,5.82,2],[1,-0.656,0.307,0.033,1.08,0],[1,-0.382,-0.573,0.036,3.51,1],[1,0.393,0.128,0.037,5.7,2],[1,0.118,-0.325,0.039,1.56,0],[1,-0.175,-0.194,0.034,2.98,1],[1,-0.061,0.706,0.04,0.02,2],[1,0.053,0.304,0.036,1.65,0],[1,0.527,-0.368,0.036,4.16,1],[1,-0.718,0.001,0.038,1.87,2],[1,0.319,-0.348,0.04,3.06,0],[1,-0.395,-0.041,0.033,0.54,1],[1,0.627,0.269,0.036,4.0,2],[1,-0.491,0.532,0.031,3.38,0],[1,-0.007,-0.552,0.033,3.68,1],[2,-0.273,-0.377,0.162,3.18,0],[2,-0.146,0.51,0.168,5.87,1],[2,0.728,0.001,0.22,4.27,2],[2,-0.642,0.039,0.22,1.46,0],[2,0.176,0.024,0.187,5.56,1],[2,0.182,-0.504,0.186,0.39,2],[2,0.367,0.63,0.198,4.44,0],[2,-0.177,0.001,0.201,2.01,1],[2,0.543,-0.418,0.219,3.07,2],[2,-0.451,0.44,0.2,0.34,0],[37,0.092,-0.064,0.005,5.37,0],[37,0.658,0.383,0.009,1.67,1],[37,0.247,-0.014,0.01,2.88,2],[37,-0.418,0.033,0.007,0.92,0],[37,0.03,-0.135,0.005,0.95,1],[37,-0.143,-0.402,0.006,0.51,2],[37,0.519,-0.431,0.006,1.85,0],[37,0.387,-0.553,0.007,1.16,1],[37,0.068,0.475,0.008,2.23,2],[37,-0.192,-0.303,0.007,0.03,0],[37,-0.368,-0.46,0.009,2.45,1],[37,-0.59,0.43,0.006,0.79,2],[37,-0.615,0.067,0.007,4.21,0],[37,0.489,0.193,0.007,3.76,1],[37,-0.631,-0.432,0.007,0.22,2],[37,-0.165,-0.657,0.008,4.5,0],[37,-0.648,0.289,0.01,5.92,1],[37,0.423,-0.451,0.007,1.26,2],[37,0.05,0.776,0.006,1.15,0],[37,-0.14,0.536,0.009,0.75,1],[37,-0.574,0.172,0.007,4.66,2],[37,0.72,-0.162,0.005,4.15,0],[37,0.052,0.587,0.007,3.27,1],[37,0.146,-0.308,0.007,3.71,2],[37,-0.165,0.215,0.005,0.05,0],[37,-0.462,-0.481,0.007,2.54,1],[37,0.605,-0.036,0.007,2.1,2],[37,-0.012,-0.546,0.008,1.99,0],[37,-0.409,0.444,0.01,3.35,1],[37,-0.564,-0.455,0.008,3.94,2],[37,-0.69,-0.167,0.009,2.69,0],[37,0.576,0.257,0.007,5.14,1],[37,0.397,0.324,0.008,6.18,2],[37,0.041,-0.323,0.006,3.27,0],[37,-0.204,-0.609,0.006,5.4,1],[37,-0.642,0.259,0.009,1.87,2],[37,0.627,-0.117,0.006,6.07,0],[37,-0.132,0.031,0.006,1.09,1],[37,-0.695,-0.086,0.006,5.34,2],[37,-0.195,-0.637,0.006,1.51,0],[37,0.049,-0.727,0.007,1.25,1],[37,0.538,0.14,0.006,5.5,2],[37,-0.406,-0.581,0.006,4.63,0],[37,-0.206,0.512,0.006,3.4,1],[37,0.382,0.345,0.008,6.18,2],[37,-0.033,-0.145,0.006,3.95,0]],"prosciutto-funghi":[[5,0.514,0.275,0.155,1.01,0],[5,-0.671,-0.257,0.164,0.24,1],[5,0.083,-0.406,0.172,4.45,2],[5,-0.361,0.625,0.147,3.91,0],[5,0.121,0.574,0.133,5.84,1],[5,-0.199,0.117,0.168,5.51,2],[5,0.603,-0.296,0.161,2.09,0],[5,-0.384,-0.525,0.152,0.64,1],[5,-0.473,0.259,0.156,1.41,2],[5,0.249,-0.097,0.142,4.74,0],[5,-0.124,-0.698,0.144,1.92,1],[5,-0.048,-0.143,0.164,0.44,2],[3,0.219,0.248,0.077,2.22,0],[3,0.391,-0.506,0.079,0.11,1],[3,-0.297,-0.094,0.095,4.82,2],[3,-0.618,0.384,0.094,0.65,0],[3,0.657,0.041,0.092,2.31,1],[3,-0.37,-0.572,0.102,0.64,2],[3,-0.229,0.662,0.089,1.92,0],[3,0.027,-0.285,0.09,3.87,1],[3,0.137,0.649,0.084,0.92,2],[3,-0.046,-0.727,0.082,4.57,0],[3,-0.672,-0.288,0.09,3.08,1],[3,-0.22,0.239,0.081,3.1,2],[3,0.247,-0.144,0.075,3.74,0],[3,0.117,-0.542,0.094,4.9,1],[3,-0.496,0.118,0.089,0.17,2],[3,-0.706,-0.026,0.1,1.0,0],[3,0.451,0.555,0.102,3.38,1],[3,-0.401,0.422,0.097,3.5,2],[3,0.501,-0.203,0.085,4.19,0]],"4-stagioni":[[5,-0.552,0.309,0.135,5.7,0],[5,0.19,-0.683,0.135,3.04,1],[5,0.539,0.481,0.163,3.45,2],[5,-0.032,-0.085,0.155,0.83,0],[5,-0.535,-0.228,0.166,3.27,1],[5,0.608,-0.327,0.165,1.58,2],[5,-0.126,0.591,0.144,0.73,0],[5,0.394,0.007,0.171,1.31,1],[5,0.195,0.679,0.14,1.18,2],[3,-0.255,-0.681,0.085,6.14,0],[3,0.233,0.266,0.097,5.79,1],[3,-0.568,0.079,0.091,0.26,2],[3,0.359,-0.345,0.097,2.5,0],[3,-0.549,-0.355,0.09,5.37,1],[3,0.675,0.041,0.089,2.62,2],[3,-0.298,0.606,0.091,5.24,0],[3,-0.103,-0.073,0.085,3.35,1],[3,0.403,0.597,0.1,5.26,2],[3,0.189,-0.611,0.087,0.82,0],[3,0.533,0.339,0.087,4.28,1],[3,-0.02,-0.397,0.076,4.13,2],[7,-0.082,0.245,0.096,1.91,0],[7,-0.457,-0.525,0.097,0.81,1],[7,0.337,-0.525,0.095,4.18,2],[7,0.594,0.212,0.111,0.58,0],[7,-0.691,0.077,0.093,4.8,1],[7,0.201,0.587,0.102,0.21,2],[7,-0.133,-0.229,0.109,4.61,0],[7,-0.275,0.569,0.084,4.78,1],[6,0.198,-0.035,0.05,6.05,0],[6,-0.048,-0.648,0.04,0.39,1],[6,-0.344,0.406,0.039,5.68,2],[6,-0.58,-0.235,0.041,3.07,0],[6,0.334,0.484,0.042,1.08,1],[6,0.616,-0.316,0.044,4.8,2],[6,-0.222,0.017,0.039,4.3,0],[6,0.515,0.063,0.039,2.42,1],[6,-0.661,0.23,0.044,3.05,2],[6,0.003,0.432,0.041,5.63,0],[6,0.285,-0.599,0.041,2.16,1],[6,-0.221,-0.374,0.048,4.55,2],[6,0.244,-0.333,0.039,5.62,0],[6,-0.3,-0.666,0.047,5.66,1]],"4-formaggi":[[8,-0.159,-0.343,0.103,1.75,0],[8,0.476,0.434,0.111,2.54,1],[8,-0.638,0.34,0.126,2.15,2],[8,0.459,-0.154,0.103,4.7,0],[8,-0.069,0.281,0.124,3.77,1],[8,0.367,-0.542,0.112,5.06,2],[8,-0.601,-0.185,0.106,3.58,0],[8,0.135,0.667,0.125,2.22,1],[8,-0.23,0.652,0.121,2.03,2],[10,0.152,-0.097,0.078,0.58,0],[10,-0.413,0.402,0.075,5.27,1],[10,-0.464,-0.44,0.088,2.24,2],[10,0.393,0.558,0.073,5.32,0],[10,0.168,-0.718,0.088,1.58,1],[10,0.6,-0.015,0.081,0.84,2],[10,-0.706,0.035,0.07,1.78,0],[10,0.567,-0.474,0.066,0.41,1],[10,0.048,0.726,0.068,6.24,2],[10,-0.222,-0.046,0.078,0.55,0],[10,0.045,0.389,0.069,1.86,1],[10,-0.154,-0.644,0.067,4.98,2],[10,0.26,-0.488,0.089,4.77,0],[9,-0.39,0.122,0.058,2.05,0],[9,0.392,0.175,0.068,4.9,1],[9,-0.237,-0.546,0.055,1.32,2],[9,0.657,-0.311,0.055,2.69,0],[9,-0.306,0.524,0.052,1.46,1],[9,0.405,0.579,0.056,3.88,2],[9,0.214,-0.3,0.056,5.24,0],[9,0.046,0.504,0.055,0.31,1],[9,0.026,0.146,0.053,2.78,2],[9,0.175,-0.674,0.066,3.76,0],[9,-0.691,-0.23,0.058,1.77,1],[9,0.705,0.085,0.055,3.04,2],[9,-0.194,-0.29,0.066,1.82,0],[9,0.457,-0.042,0.067,5.59,1],[9,-0.706,0.08,0.055,1.7,2]],"diavola":[[13,-0.036,0.379,0.082,4.73,0],[13,-0.586,-0.397,0.111,2.17,1],[13,0.344,-0.436,0.103,3.48,2],[13,0.623,0.139,0.083,5.12,0],[13,-0.244,-0.038,0.104,1.82,1],[13,-0.565,0.441,0.081,2.64,2],[13,0.391,0.608,0.1,2.67,0],[13,-0.222,-0.565,0.082,0.05,1],[13,0.208,0.079,0.085,5.39,2],[13,0.621,-0.242,0.086,6.02,0],[13,0.101,-0.234,0.084,2.58,1],[13,0.106,0.717,0.087,4.87,2],[13,-0.654,0.03,0.106,5.59,0],[13,-0.161,-0.291,0.101,4.13,1],[13,-0.265,0.431,0.081,4.73,2],[13,-0.379,0.192,0.086,2.96,0],[13,0.11,-0.68,0.093,4.81,1],[13,-0.039,0.127,0.084,3.6,2],[13,-0.002,-0.454,0.102,2.42,0]],"tonno":[[15,0.513,0.106,0.071,1.13,0],[15,-0.711,-0.205,0.061,3.72,1],[15,-0.292,0.559,0.052,3.75,2],[15,0.342,-0.553,0.071,4.97,0],[15,-0.116,-0.19,0.058,3.85,1],[15,0.402,0.605,0.064,2.77,2],[15,-0.256,-0.596,0.067,3.24,0],[15,-0.655,0.267,0.062,5.37,1],[15,-0.045,0.191,0.065,4.92,2],[15,0.319,-0.192,0.063,3.7,0],[15,0.722,-0.15,0.064,5.06,1],[15,0.03,0.596,0.059,5.98,2],[15,-0.362,0.214,0.06,3.89,0],[15,0.598,0.365,0.068,2.54,1],[15,0.092,-0.368,0.061,1.71,2],[15,-0.408,-0.096,0.072,1.31,0],[15,-0.485,-0.366,0.065,1.58,1],[15,0.198,0.413,0.071,3.39,2],[15,0.135,0.132,0.064,3.45,0],[15,0.096,-0.598,0.066,4.37,1],[15,0.601,-0.41,0.058,1.69,2],[15,-0.142,0.709,0.065,4.66,0],[15,-0.628,0.016,0.06,5.15,1],[15,-0.063,-0.716,0.053,1.61,2],[15,-0.393,0.399,0.055,5.01,0],[15,0.255,-0.006,0.056,2.77,1],[7,0.503,-0.117,0.097,3.38,0],[7,-0.153,0.422,0.092,1.62,1],[7,-0.136,-0.393,0.093,2.88,2],[7,0.528,0.398,0.11,4.46,0],[7,-0.623,0.136,0.102,5.39,1],[7,0.321,-0.521,0.102,3.85,2],[7,0.109,0.105,0.107,3.45,0],[7,0.175,0.512,0.092,4.02,1],[16,0.115,-0.112,0.097,2.62,0],[16,0.459,-0.346,0.096,3.18,1],[16,0.324,0.294,0.072,5.96,2],[16,-0.102,-0.545,0.077,4.76,0],[16,-0.44,0.09,0.08,5.76,1],[16,-0.519,-0.315,0.069,3.83,2],[16,-0.158,0.484,0.09,4.14,0],[16,0.636,0.153,0.085,0.24,1],[16,-0.706,-0.067,0.083,4.73,2],[16,-0.567,0.463,0.072,2.96,0],[16,-0.216,-0.192,0.069,1.24,1],[16,0.24,0.642,0.092,2.96,2],[16,-0.124,0.101,0.096,0.95,0],[16,0.252,-0.541,0.086,1.25,1],[16,0.534,0.4,0.098,3.46,2],[16,0.353,0.008,0.063,3.39,0],[16,-0.061,0.7,0.06,2.38,1]],"gamberetti-zucchine":[[18,-0.19,-0.229,0.089,6.15,0],[18,0.215,0.667,0.082,4.94,1],[18,0.648,-0.295,0.083,1.57,2],[18,-0.659,0.32,0.08,2.27,0],[18,0.169,-0.71,0.068,3.47,1],[18,0.241,0.113,0.073,0.31,2],[18,-0.661,-0.156,0.085,3.93,0],[18,-0.22,0.487,0.067,1.39,1],[18,-0.243,-0.676,0.087,1.92,2],[18,0.655,0.115,0.075,3.31,0],[18,-0.365,0.066,0.072,6.05,1],[18,0.235,-0.326,0.084,5.14,2],[18,-0.51,-0.437,0.086,1.08,0],[18,0.582,0.4,0.08,4.08,1],[18,0.442,-0.525,0.089,3.97,2],[18,0.339,0.436,0.082,3.34,0],[18,0.481,-0.088,0.078,1.51,1],[18,-0.111,0.723,0.088,2.72,2],[18,-0.079,0.054,0.072,0.75,0],[17,-0.403,0.339,0.079,4.98,0],[17,-0.351,-0.544,0.086,6.27,1],[17,0.453,0.154,0.079,1.33,2],[17,0.218,-0.341,0.092,1.83,0],[17,0.272,0.579,0.091,0.45,1],[17,-0.19,-0.109,0.077,3.08,2],[17,-0.694,-0.235,0.099,0.55,0],[17,0.657,-0.296,0.1,3.64,1],[17,-0.679,0.146,0.088,5.44,2],[17,-0.152,0.688,0.084,0.65,0],[17,0.011,0.154,0.077,5.26,1],[17,-0.062,-0.564,0.101,0.82,2],[17,-0.139,0.344,0.079,3.18,0],[17,0.528,0.455,0.099,5.62,1],[17,0.243,0.009,0.074,3.3,2],[17,0.261,0.256,0.098,1.12,0]],"patate-salsiccia":[[23,0.222,-0.047,0.086,1.44,0],[23,-0.708,-0.167,0.109,3.72,1],[23,-0.325,0.599,0.093,1.51,2],[23,0.13,-0.727,0.105,5.26,0],[23,-0.263,0.112,0.107,3.9,1],[23,-0.304,-0.541,0.084,5.29,2],[23,0.242,0.551,0.09,5.09,0],[23,0.663,-0.141,0.081,3.87,1],[23,0.65,0.321,0.087,4.44,2],[23,-0.593,0.328,0.102,4.82,0],[23,-0.008,0.359,0.082,4.39,1],[23,-0.188,-0.213,0.087,3.56,2],[23,0.258,-0.376,0.097,3.13,0],[23,0.452,0.089,0.095,5.8,1],[23,0.458,-0.556,0.103,0.11,2],[23,0.006,0.668,0.108,4.95,0],[23,-0.076,-0.617,0.085,4.34,1],[23,0.366,0.297,0.1,5.72,2],[22,-0.449,-0.059,0.054,1.91,0],[22,0.601,-0.328,0.058,5.92,1],[22,0.139,0.27,0.046,2.15,2],[22,-0.31,0.668,0.059,2.56,0],[22,-0.253,-0.655,0.051,2.85,1],[22,0.138,-0.207,0.045,3.9,2],[22,0.633,0.297,0.047,3.66,0],[22,0.448,-0.008,0.059,2.12,1],[22,0.28,0.685,0.051,2.46,2],[22,-0.091,0.066,0.045,3.74,0],[22,0.302,-0.504,0.054,4.56,1],[22,-0.67,0.192,0.038,6.09,2],[22,-0.193,-0.32,0.058,2.72,0],[22,-0.501,-0.478,0.063,2.17,1],[22,-0.72,-0.135,0.049,5.53,2],[22,-0.013,0.737,0.06,6.09,0],[22,-0.187,0.392,0.049,5.06,1],[22,0.476,0.494,0.043,2.63,2],[22,0.022,0.473,0.052,2.97,0],[22,0.726,-0.101,0.051,1.25,1],[22,-0.409,-0.29,0.05,4.6,2],[22,-0.074,-0.522,0.047,5.2,0],[40,-0.677,-0.365,0.014,5.94,0],[40,0.068,-0.027,0.014,1.68,1],[40,-0.382,-0.213,0.008,2.41,2],[40,-0.402,-0.336,0.008,0.98,0],[40,-0.215,-0.208,0.011,2.61,1],[40,0.367,-0.377,0.012,3.97,2],[40,-0.032,-0.554,0.008,0.04,0],[40,-0.27,-0.649,0.015,4.29,1],[40,0.118,-0.298,0.011,2.52,2],[40,-0.328,-0.241,0.017,4.77,0],[40,-0.24,0.185,0.008,5.7,1],[40,-0.471,0.213,0.01,0.29,2],[40,-0.607,0.162,0.015,4.2,0],[40,-0.304,0.389,0.011,5.76,1],[40,-0.017,-0.619,0.011,5.92,2],[40,0.487,-0.003,0.014,1.22,0],[40,-0.379,-0.629,0.01,4.32,1],[40,-0.165,-0.038,0.009,1.21,2],[40,0.102,-0.066,0.01,0.28,0],[40,0.076,-0.445,0.008,1.15,1],[40,-0.56,0.004,0.016,3.26,2],[40,-0.129,-0.511,0.015,1.02,0],[40,0.38,0.14,0.015,2.35,1],[40,0.41,0.066,0.01,4.69,2],[40,-0.051,0.058,0.009,2.57,0],[40,0.646,0.278,0.009,4.66,1],[40,0.447,0.333,0.014,5.37,2],[40,0.337,-0.024,0.009,0.57,0],[40,0.633,0.424,0.013,0.94,1],[40,0.717,0.198,0.017,4.06,2],[40,0.146,0.758,0.014,6.11,0],[40,0.223,0.15,0.017,5.55,1],[40,-0.062,-0.677,0.016,3.1,2],[40,-0.017,0.356,0.008,3.61,0],[40,-0.736,0.052,0.016,2.36,1],[40,-0.747,0.038,0.015,1.64,2],[40,-0.33,-0.076,0.016,4.74,0],[40,0.217,0.687,0.011,0.14,1],[40,-0.105,0.201,0.009,1.58,2],[40,-0.438,-0.073,0.016,0.8,0],[40,-0.203,0.407,0.014,6.18,1],[40,-0.538,0.179,0.013,5.89,2],[40,-0.341,0.543,0.011,6.18,0],[40,-0.771,-0.108,0.01,2.39,1],[40,0.729,0.069,0.012,4.74,2],[40,-0.518,0.373,0.016,2.65,0],[24,-0.204,0.496,0.044,2.8,0],[24,-0.028,-0.749,0.044,3.88,1],[24,0.664,0.034,0.042,5.99,2],[24,-0.687,-0.206,0.042,1.16,0],[24,-0.03,-0.042,0.043,1.05,1],[24,0.419,-0.387,0.047,5.23,2],[24,0.376,0.554,0.043,4.4,0],[24,-0.325,-0.411,0.046,0.58,1],[24,-0.452,0.299,0.04,4.2,2],[24,0.317,0.15,0.045,4.88,0],[24,0.084,0.371,0.039,1.97,1],[24,0.327,-0.682,0.036,3.35,2],[24,0.259,-0.155,0.046,2.4,0],[24,-0.403,-0.085,0.035,4.83,1],[24,-0.703,0.142,0.04,4.69,2],[24,-0.003,0.65,0.044,2.45,0],[24,0.703,-0.21,0.043,1.58,1],[24,0.62,0.379,0.039,6.22,2],[24,0.055,-0.391,0.043,1.14,0],[24,0.485,-0.155,0.04,2.16,1],[24,-0.512,-0.298,0.038,4.86,2],[24,-0.235,0.17,0.036,2.18,0],[24,0.068,0.169,0.044,1.6,1],[24,0.627,-0.427,0.042,5.74,2],[24,-0.406,0.631,0.036,5.46,0],[24,0.195,0.015,0.041,4.49,1],[24,-0.635,0.387,0.045,2.93,2],[24,-0.274,-0.688,0.048,1.92,0],[24,-0.139,-0.483,0.04,2.78,1],[24,-0.106,-0.296,0.047,3.39,2],[24,0.315,0.376,0.038,5.96,0],[24,0.229,0.659,0.037,2.52,1],[24,-0.537,-0.496,0.038,3.27,2],[24,-0.56,0.063,0.041,1.63,0],[24,0.486,0.182,0.036,5.03,1],[24,-0.226,-0.141,0.042,4.61,2],[24,-0.323,0.442,0.046,5.77,0],[24,0.014,-0.552,0.045,3.75,1],[24,0.103,-0.159,0.036,3.89,2],[24,0.493,-0.57,0.042,4.15,0],[24,-0.414,-0.607,0.038,2.55,1],[24,0.183,-0.529,0.045,3.63,2],[24,-0.134,0.738,0.044,0.67,0],[24,-0.712,-0.011,0.038,3.89,1],[24,0.373,-0.055,0.047,5.71,2],[24,-0.098,0.307,0.039,2.31,0],[24,0.191,-0.331,0.037,5.84,1],[24,-0.622,-0.392,0.045,1.57,2],[24,-0.31,-0.247,0.038,4.58,0],[24,-0.542,0.531,0.045,1.94,1],[24,0.442,0.432,0.038,2.03,2],[24,-0.424,0.087,0.043,2.69,0],[24,0.136,-0.691,0.044,0.45,1],[24,0.666,0.254,0.048,4.31,2],[24,0.095,0.512,0.039,2.89,0],[24,-0.136,0.615,0.041,5.36,1],[24,-0.051,0.191,0.048,0.81,2],[24,0.551,-0.032,0.037,3.11,0],[24,0.605,0.147,0.043,5.14,1],[24,-0.199,-0.025,0.041,4.0,2]],"vegetariana":[[19,-0.574,0.442,0.098,5.59,0],[19,0.488,-0.458,0.106,5.61,1],[19,0.383,0.569,0.118,2.12,2],[19,-0.295,-0.314,0.103,3.37,0],[19,0.113,0.135,0.114,0.79,1],[19,0.618,0.049,0.101,1.01,2],[19,0.073,-0.53,0.118,4.79,0],[19,-0.052,0.626,0.104,4.23,1],[18,-0.533,-0.053,0.067,0.64,0],[18,0.249,-0.274,0.079,0.65,1],[18,0.568,0.342,0.089,2.85,2],[18,-0.111,0.416,0.082,1.44,0],[18,-0.315,-0.652,0.086,2.98,1],[18,0.212,0.142,0.079,1.99,2],[18,-0.515,0.409,0.089,2.71,0],[18,0.508,0.023,0.084,0.55,1],[18,0.218,0.484,0.08,3.17,2],[18,0.175,-0.713,0.072,4.58,0],[18,-0.044,0.718,0.073,5.69,1],[3,-0.059,-0.173,0.085,4.65,0],[3,-0.653,0.229,0.087,5.46,1],[3,0.678,-0.23,0.087,4.59,2],[3,0.292,0.678,0.085,3.35,0],[3,-0.592,-0.412,0.094,4.19,1],[3,0.291,0.214,0.09,3.05,2],[3,-0.364,0.497,0.095,0.17,0],[3,0.003,-0.732,0.087,3.64,1],[3,0.378,-0.495,0.074,5.73,2],[20,-0.179,0.072,0.108,4.94,0],[20,-0.311,0.67,0.114,5.52,1],[20,-0.132,-0.519,0.112,3.28,2],[20,0.403,0.403,0.092,5.47,0],[20,-0.72,0.055,0.09,0.57,1],[20,0.268,-0.106,0.111,0.1,2],[20,0.549,-0.486,0.087,3.01,0],[20,0.67,0.013,0.086,1.2,1],[20,-0.459,-0.156,0.09,0.33,2],[20,-0.057,0.422,0.093,3.27,0],[20,-0.439,-0.588,0.086,0.9,1],[20,-0.459,0.269,0.083,4.2,2],[20,0.155,0.682,0.076,3.59,0],[20,0.216,-0.401,0.096,1.63,1],[20,-0.045,-0.149,0.099,4.07,2],[21,0.468,-0.264,0.051,0.72,0],[21,0.125,0.294,0.066,0.89,1],[21,-0.259,-0.464,0.056,0.67,2],[21,-0.473,0.182,0.064,0.14,0],[21,0.628,0.257,0.054,5.57,1],[21,0.119,-0.361,0.06,4.01,2],[21,0.09,0.723,0.054,5.51,0],[21,-0.405,0.603,0.058,0.55,1],[21,-0.069,-0.006,0.06,2.1,2],[21,0.205,-0.68,0.058,5.47,0],[16,0.461,0.219,0.071,4.83,0],[16,-0.66,-0.212,0.075,3.47,1],[16,-0.239,-0.215,0.083,3.26,2],[16,0.088,-0.569,0.078,4.19,0],[16,-0.306,0.251,0.075,1.12,1],[16,0.176,-0.113,0.056,4.75,2],[16,0.535,-0.173,0.067,3.66,0],[16,-0.686,0.263,0.055,0.59,1],[16,-0.142,0.675,0.069,4.83,2]],"parma":[[27,0.114,0.402,0.1,1.37,0],[27,-0.427,-0.216,0.135,4.35,1],[27,0.573,-0.112,0.116,0.98,2],[27,0.064,-0.528,0.144,3.64,0],[27,-0.339,0.397,0.147,2.34,1],[27,0.064,-0.112,0.093,2.55,2],[27,0.49,0.236,0.141,2.65,0],[27,-0.347,0.079,0.14,3.2,1],[27,0.312,0.025,0.119,0.33,2],[27,-0.211,-0.499,0.125,4.31,0],[27,0.391,-0.343,0.131,0.14,1],[27,-0.072,0.564,0.088,0.69,2],[27,-0.173,-0.243,0.12,3.98,0],[27,-0.214,0.238,0.137,4.32,1],[27,0.205,0.196,0.123,0.19,2],[27,-0.252,-0.074,0.121,2.52,0],[27,-0.576,0.016,0.134,2.85,1],[27,0.153,-0.319,0.113,1.59,2],[27,0.574,0.105,0.11,1.29,0],[27,-0.478,0.211,0.16,1.21,1],[27,-0.42,-0.423,0.1,3.2,2],[27,0.31,0.499,0.135,3.89,0],[27,0.328,-0.159,0.151,5.42,1],[27,0.279,-0.51,0.096,3.69,2],[27,0.0,0.194,0.126,5.37,0],[27,-0.1,0.03,0.106,4.56,1],[27,-0.023,-0.301,0.15,1.63,2],[27,-0.427,-0.05,0.125,4.7,0],[27,0.379,0.171,0.119,3.35,1],[27,0.058,0.569,0.094,4.89,2],[27,0.098,0.072,0.128,3.43,0],[27,0.418,0.38,0.088,3.15,1],[27,-0.042,0.424,0.135,6.21,2],[27,0.232,0.346,0.15,2.26,0],[27,0.243,-0.407,0.135,4.51,1],[27,-0.472,0.094,0.101,3.06,2],[27,-0.083,-0.539,0.144,0.95,0],[27,-0.244,0.493,0.144,2.58,1],[27,0.436,-0.222,0.148,1.91,2],[27,-0.557,-0.124,0.106,4.67,0],[27,0.182,-0.054,0.146,0.81,1],[27,-0.197,-0.384,0.099,3.89,2],[27,-0.125,0.478,0.103,1.12,0],[27,-0.083,-0.423,0.127,4.08,1],[27,0.177,0.511,0.151,1.84,2],[27,-0.328,0.23,0.137,1.78,0],[27,-0.223,0.054,0.093,4.94,1],[27,-0.177,0.362,0.15,0.68,2],[27,-0.09,0.159,0.128,4.21,0],[27,-0.303,-0.307,0.13,2.38,1],[27,-0.041,-0.098,0.107,1.75,2],[27,0.45,-0.013,0.15,6.17,0],[27,-0.349,-0.134,0.162,1.47,1],[27,0.158,-0.499,0.109,0.87,2],[26,-0.492,0.339,0.174,2.25,0],[26,0.481,0.274,0.162,5.61,1],[26,-0.306,-0.502,0.166,0.42,2],[26,-0.015,0.594,0.167,1.32,0],[26,0.493,-0.335,0.175,4.88,1],[26,0.039,-0.119,0.175,0.28,2],[26,-0.445,-0.054,0.181,3.66,0],[26,0.202,-0.438,0.16,5.49,1],[26,-0.152,0.215,0.164,0.15,2],[26,0.16,0.334,0.173,4.44,0],[27,0.382,-0.36,0.085,2.35,0],[27,-0.491,0.296,0.092,0.22,1],[27,0.244,0.503,0.084,4.17,2],[27,-0.324,-0.376,0.105,6.05,0],[27,-0.047,0.042,0.086,4.12,1],[27,0.008,-0.48,0.122,0.8,2],[27,0.557,0.157,0.105,0.94,0],[27,-0.108,0.59,0.085,0.03,1],[27,-0.473,-0.041,0.117,0.38,2],[27,0.256,0.179,0.088,1.99,0],[27,0.203,-0.123,0.116,2.68,1],[27,-0.148,0.319,0.12,1.79,2],[27,-0.103,-0.254,0.074,5.5,0],[27,-0.321,0.45,0.079,2.69,1],[27,0.411,0.328,0.114,1.23,2],[27,0.507,-0.057,0.111,3.83,0],[27,0.127,-0.326,0.081,3.86,1],[27,-0.231,-0.049,0.103,5.69,2],[27,0.089,0.265,0.119,1.69,0],[27,0.073,0.465,0.11,4.86,1],[27,-0.201,-0.49,0.116,4.82,2],[27,-0.547,-0.209,0.082,2.99,0],[27,0.319,-0.221,0.112,4.83,1],[27,-0.416,0.109,0.095,4.57,2],[27,-0.584,0.115,0.072,5.18,0],[27,0.239,-0.47,0.079,1.05,1],[25,-0.279,0.439,0.06,2.94,0],[25,0.015,-0.603,0.055,1.86,1],[25,0.554,0.193,0.087,3.32,2],[25,0.047,-0.031,0.082,5.9,0],[25,-0.624,-0.197,0.088,1.91,1],[25,0.558,-0.382,0.062,1.85,2],[25,0.329,0.522,0.079,0.96,0],[25,-0.63,0.168,0.077,5.63,1],[25,-0.356,-0.471,0.046,3.02,2],[25,0.253,-0.359,0.088,2.57,0],[25,-0.019,0.252,0.063,3.25,1],[25,-0.012,0.653,0.066,0.75,2],[25,-0.307,-0.207,0.048,4.03,0],[25,0.422,-0.054,0.051,3.16,1],[25,-0.386,0.152,0.075,2.66,2],[25,0.219,0.254,0.066,5.65,0],[25,0.371,-0.557,0.08,1.9,1],[25,-0.481,0.415,0.081,4.67,2],[25,-0.158,-0.404,0.057,0.25,0],[25,-0.463,-0.049,0.09,2.94,1]],"mortadella":[[28,0.345,-0.241,0.193,0.18,0],[28,-0.537,0.069,0.196,4.3,1],[28,0.193,0.465,0.197,4.92,2],[28,-0.199,-0.395,0.209,1.81,0],[28,-0.308,0.462,0.231,1.68,1],[28,0.006,0.081,0.226,5.86,2],[28,0.447,0.258,0.234,1.25,0],[28,0.183,-0.518,0.207,2.66,1],[29,-0.4,-0.142,0.154,1.37,0],[29,0.56,-0.034,0.161,5.28,1],[29,0.26,0.566,0.193,5.29,2],[29,0.31,-0.51,0.165,2.88,0],[12,0.022,0.301,0.113,0.97,0],[12,-0.038,-0.521,0.133,4.54,1],[12,0.573,-0.118,0.117,1.63,2],[12,0.482,0.334,0.118,1.89,0],[12,-0.475,-0.052,0.109,2.54,1],[12,0.114,-0.158,0.129,4.0,2],[12,-0.448,0.333,0.117,5.26,0],[12,0.407,-0.466,0.112,5.87,1],[39,0.327,-0.107,0.01,5.43,0],[39,0.061,0.176,0.012,2.35,1],[39,-0.483,-0.241,0.009,2.46,2],[39,-0.669,-0.323,0.009,1.3,0],[39,0.104,0.719,0.009,0.59,1],[39,-0.018,-0.43,0.014,3.66,2],[39,0.63,-0.065,0.009,1.21,0],[39,0.303,0.268,0.017,4.37,1],[39,0.141,-0.615,0.015,0.6,2],[39,-0.579,0.26,0.014,1.32,0],[39,-0.041,-0.482,0.011,4.5,1],[39,-0.425,0.336,0.009,0.29,2],[39,-0.59,0.387,0.013,5.18,0],[39,-0.055,0.057,0.014,1.92,1],[39,0.391,-0.442,0.011,0.01,2],[39,-0.115,-0.235,0.011,0.62,0],[39,-0.35,-0.239,0.018,3.6,1],[39,0.663,0.184,0.018,3.68,2],[39,-0.29,0.582,0.012,2.51,0],[39,0.691,-0.049,0.017,0.22,1],[39,-0.061,0.009,0.013,0.69,2],[39,-0.364,0.253,0.009,1.53,0],[39,0.515,-0.036,0.016,2.61,1],[39,-0.389,-0.607,0.015,0.34,2],[39,-0.31,0.342,0.015,5.02,0],[39,-0.307,0.631,0.011,0.27,1],[39,-0.514,-0.56,0.008,0.45,2],[39,0.038,0.373,0.015,3.35,0],[39,0.41,0.433,0.012,5.41,1],[39,-0.741,-0.158,0.011,2.38,2],[39,-0.134,-0.29,0.011,0.1,0],[39,-0.293,0.037,0.015,3.42,1],[39,0.692,0.144,0.015,4.36,2],[39,0.184,-0.165,0.014,3.93,0],[39,-0.198,-0.317,0.014,0.93,1],[39,-0.083,0.572,0.015,3.29,2],[39,0.439,0.007,0.017,4.56,0],[39,0.051,0.074,0.012,3.87,1],[39,-0.196,-0.645,0.013,4.34,2],[39,0.058,0.027,0.016,5.1,0],[39,-0.379,0.449,0.012,3.43,1],[39,0.386,-0.523,0.012,2.56,2],[39,-0.422,-0.578,0.015,5.4,0],[39,0.124,0.506,0.011,1.8,1],[39,0.144,-0.462,0.017,5.18,2],[39,0.702,-0.219,0.012,5.39,0],[39,0.072,-0.261,0.009,1.47,1],[39,0.218,-0.195,0.016,1.63,2],[39,-0.131,0.419,0.017,5.45,0],[39,0.392,-0.093,0.018,4.45,1],[39,0.2,0.378,0.018,2.65,2],[39,-0.055,-0.772,0.008,3.12,0],[39,-0.434,0.389,0.011,1.96,1],[39,0.135,-0.376,0.015,3.23,2],[39,-0.403,0.329,0.012,1.29,0],[39,-0.541,0.238,0.009,1.51,1],[39,0.154,-0.231,0.011,3.66,2],[39,-0.327,-0.024,0.009,4.11,0],[39,-0.438,0.207,0.013,2.5,1],[39,0.303,-0.35,0.01,4.73,2]],"patate-wurstel":[[23,0.238,0.422,0.085,2.41,0],[23,-0.042,-0.733,0.094,0.4,1],[23,-0.64,0.346,0.107,3.04,2],[23,0.554,-0.245,0.102,5.61,0],[23,-0.591,-0.436,0.102,4.15,1],[23,-0.151,0.699,0.105,3.22,2],[23,0.015,-0.18,0.085,1.41,0],[23,-0.471,-0.035,0.106,4.54,1],[23,0.594,0.179,0.09,1.3,2],[23,-0.301,0.233,0.084,3.26,0],[23,0.297,0.035,0.09,3.26,1],[23,0.266,-0.41,0.105,5.58,2],[23,-0.024,0.113,0.111,1.0,0],[23,-0.323,-0.443,0.1,1.96,1],[23,-0.075,-0.473,0.094,2.06,2],[23,-0.409,0.482,0.081,1.01,0],[23,-0.094,0.389,0.087,6.11,1],[14,0.533,0.494,0.043,5.85,0],[14,-0.283,-0.209,0.054,2.71,1],[14,0.465,-0.516,0.05,5.85,2],[14,-0.008,0.323,0.05,4.08,0],[14,-0.659,0.161,0.056,0.86,1],[14,-0.038,-0.73,0.053,5.98,2],[14,0.538,0.046,0.044,3.92,0],[14,0.297,0.218,0.045,3.55,1],[14,-0.262,0.671,0.057,5.18,2],[14,0.099,-0.048,0.046,1.5,0],[14,-0.495,-0.532,0.048,0.29,1],[14,0.183,0.648,0.052,5.15,2],[14,-0.339,0.117,0.053,2.16,0],[14,0.044,-0.391,0.051,4.97,1],[14,-0.669,-0.166,0.058,0.76,2],[14,-0.565,0.439,0.057,3.61,0],[14,0.377,-0.254,0.055,3.92,1],[14,-0.18,-0.446,0.05,1.07,2],[14,-0.253,-0.666,0.05,1.07,0],[14,-0.318,0.4,0.05,3.39,1],[14,-0.137,0.069,0.054,3.89,2],[14,0.461,0.317,0.056,0.42,0],[14,0.162,-0.593,0.049,5.77,1],[24,0.357,-0.208,0.035,2.33,0],[24,-0.69,0.149,0.035,3.82,1],[24,0.072,0.732,0.041,1.29,2],[24,-0.224,-0.587,0.038,3.91,0],[24,0.54,0.375,0.036,5.03,1],[24,-0.101,0.19,0.038,3.83,2],[24,-0.645,-0.354,0.036,1.06,0],[24,-0.051,-0.202,0.044,1.51,1],[24,0.204,-0.588,0.045,0.79,2],[24,0.731,0.031,0.036,3.24,0],[24,-0.362,0.659,0.045,2.86,1],[24,0.198,0.101,0.037,4.67,2],[24,0.576,-0.432,0.039,4.6,0],[24,0.098,0.419,0.038,1.79,1],[24,-0.431,-0.119,0.038,1.41,2],[24,-0.518,0.344,0.036,3.2,0],[24,-0.212,0.486,0.037,1.75,1],[24,-0.236,-0.032,0.035,4.02,2],[24,-0.653,-0.116,0.036,3.91,0],[24,-0.325,-0.319,0.044,3.04,1],[24,0.334,0.627,0.039,2.82,2],[24,-0.515,-0.551,0.039,2.46,0],[24,0.024,-0.667,0.043,3.84,1],[24,0.474,0.111,0.039,5.52,2],[24,0.118,-0.39,0.049,4.84,0],[24,0.686,-0.221,0.046,0.99,1],[24,-0.432,0.11,0.037,0.5,2],[24,0.307,0.309,0.048,2.47,0],[24,-0.309,0.341,0.042,2.43,1],[24,0.353,-0.438,0.038,3.43,2],[24,-0.061,0.588,0.047,2.38,0],[24,0.349,0.004,0.038,1.52,1],[24,-0.151,-0.398,0.04,3.62,2],[24,0.216,-0.256,0.037,2.57,0],[24,0.44,-0.592,0.048,5.86,1],[24,0.122,-0.08,0.036,4.81,2],[24,0.607,0.2,0.041,1.66,0],[24,-0.44,0.448,0.044,5.51,1],[24,0.476,0.524,0.047,4.27,2],[24,-0.046,-0.528,0.038,0.43,0],[24,0.47,-0.089,0.045,2.55,1],[24,-0.495,-0.382,0.042,2.56,2],[24,-0.029,0.328,0.038,3.72,0],[24,0.248,0.523,0.037,0.5,1],[24,-0.051,0.0,0.04,5.68,2],[24,-0.022,-0.337,0.046,1.62,0],[24,-0.547,-0.256,0.046,0.85,1],[24,0.321,0.131,0.04,3.35,2],[24,-0.588,-0.013,0.046,5.62,0],[24,-0.088,0.745,0.046,4.83,1],[24,0.524,-0.306,0.041,5.9,2],[24,-0.318,0.204,0.037,0.55,0],[24,-0.397,-0.483,0.036,1.83,1],[24,-0.209,-0.721,0.046,3.2,2],[24,0.448,0.246,0.043,6.14,0],[24,-0.193,-0.173,0.046,4.79,1],[24,0.602,-0.043,0.04,3.12,2],[24,0.05,0.099,0.037,0.15,0],[24,-0.101,-0.649,0.046,3.08,1],[24,-0.735,0.039,0.037,5.14,2]],"capricciosa":[[3,-0.035,0.267,0.097,1.41,0],[3,-0.224,-0.688,0.09,5.0,1],[3,0.503,-0.289,0.095,3.33,2],[3,-0.615,-0.189,0.094,0.58,0],[3,0.564,0.221,0.095,1.57,1],[3,-0.619,0.262,0.08,6.12,2],[3,0.004,-0.283,0.084,4.37,0],[3,0.172,0.663,0.095,6.01,1],[3,-0.187,0.585,0.086,5.3,2],[3,0.236,-0.697,0.089,2.33,0],[3,-0.449,-0.462,0.084,3.93,1],[3,0.197,0.051,0.075,1.31,2],[3,0.295,0.312,0.094,3.81,0],[3,-0.454,0.455,0.096,0.51,1],[3,-0.369,0.098,0.094,5.25,2],[5,0.316,-0.421,0.132,2.95,0],[5,-0.239,0.352,0.147,4.29,1],[5,-0.475,-0.255,0.165,1.89,2],[5,0.503,0.33,0.131,2.85,0],[5,-0.179,-0.655,0.147,1.41,1],[5,0.147,0.455,0.165,6.1,2],[5,-0.035,-0.313,0.169,1.01,0],[5,0.24,0.064,0.128,4.43,1],[5,-0.134,0.718,0.164,2.53,2],[7,0.558,0.004,0.106,1.75,0],[7,-0.083,0.443,0.091,4.4,1],[7,0.097,-0.459,0.095,5.98,2],[7,-0.575,-0.277,0.112,0.22,0],[7,-0.53,0.269,0.109,5.07,1],[7,0.337,0.612,0.111,2.16,2],[7,-0.048,-0.038,0.105,2.21,0],[7,0.198,0.301,0.091,4.51,1],[7,0.301,-0.081,0.095,5.92,2],[6,-0.206,0.174,0.044,4.84,0],[6,0.42,-0.596,0.049,5.95,1],[6,0.734,-0.057,0.039,4.07,2],[6,-0.312,-0.518,0.045,5.05,0],[6,0.38,0.626,0.041,1.78,1],[6,0.325,0.138,0.042,5.36,2],[6,-0.714,0.01,0.046,3.1,0],[6,-0.038,0.559,0.038,2.07,1],[6,-0.578,0.443,0.043,0.41,2],[6,-0.017,-0.223,0.043,3.36,0],[6,-0.632,-0.308,0.04,1.33,1],[6,0.358,-0.243,0.049,1.55,2],[6,0.586,0.406,0.04,2.87,0],[6,0.633,0.17,0.048,1.79,1],[6,0.081,0.27,0.045,0.44,2],[6,0.036,-0.578,0.049,1.94,0],[6,0.323,0.396,0.048,1.65,1]],"anconetana":[[8,-0.347,-0.603,0.105,2.22,0],[8,0.308,0.646,0.123,1.84,1],[8,0.592,-0.257,0.11,4.78,2],[8,-0.578,0.302,0.133,4.86,0],[8,0.056,0.201,0.124,5.87,1],[8,-0.5,-0.225,0.125,0.2,2],[8,0.147,-0.582,0.102,2.53,0],[8,0.642,0.263,0.133,1.3,1],[23,-0.33,0.641,0.098,1.58,0],[23,0.361,0.011,0.104,2.42,1],[23,-0.705,0.049,0.081,0.7,2],[23,-0.382,-0.517,0.091,2.21,0],[23,0.224,-0.488,0.092,2.94,1],[23,0.228,0.541,0.099,4.64,2],[23,-0.172,-0.073,0.102,1.33,0],[23,-0.013,0.243,0.102,0.51,1],[23,0.584,0.391,0.094,1.32,2],[23,0.667,-0.192,0.109,5.27,0],[23,-0.404,0.254,0.086,0.08,1],[23,-0.023,-0.325,0.106,2.94,2],[23,-0.005,0.669,0.087,5.15,0],[23,-0.077,-0.638,0.111,3.4,1],[23,-0.53,-0.202,0.098,2.38,2],[30,-0.257,-0.264,0.102,2.29,0],[30,0.293,0.219,0.105,1.92,1],[30,0.484,-0.4,0.142,4.38,2],[30,-0.493,0.37,0.101,3.44,0],[30,0.059,-0.641,0.099,0.29,1],[30,0.078,0.689,0.129,3.23,2],[30,-0.399,-0.588,0.138,2.98,0],[30,-0.668,-0.062,0.131,1.76,1],[30,-0.035,0.15,0.125,5.98,2],[30,0.629,0.331,0.107,3.17,0],[30,0.707,-0.094,0.126,2.7,1],[30,-0.125,0.47,0.112,3.88,2],[30,0.139,-0.273,0.11,0.7,0],[30,-0.303,0.113,0.116,1.63,1],[40,0.437,-0.549,0.008,1.26,0],[40,0.369,0.292,0.016,1.07,1],[40,-0.408,0.088,0.01,2.26,2],[40,-0.328,0.299,0.01,2.7,0],[40,0.3,0.296,0.017,4.79,1],[40,-0.112,0.407,0.015,3.1,2],[40,0.233,-0.469,0.013,1.06,0],[40,0.196,-0.247,0.012,3.55,1],[40,-0.31,0.126,0.01,0.19,2],[40,-0.413,0.369,0.015,0.74,0],[40,0.513,-0.259,0.011,5.72,1],[40,0.608,0.216,0.01,1.75,2],[40,-0.379,-0.031,0.016,0.78,0],[40,0.069,-0.661,0.015,1.85,1],[40,0.521,-0.323,0.01,5.91,2],[40,-0.206,-0.701,0.016,3.48,0],[40,0.516,0.584,0.016,4.52,1],[40,0.439,-0.018,0.016,6.26,2],[40,-0.036,-0.634,0.013,5.44,0],[40,0.019,0.184,0.009,3.55,1],[40,-0.356,0.618,0.01,3.16,2],[40,0.154,0.337,0.008,5.33,0],[40,-0.273,-0.495,0.016,4.68,1],[40,-0.603,-0.171,0.012,3.96,2],[40,0.039,0.211,0.016,0.4,0],[40,-0.107,-0.357,0.01,4.36,1],[40,-0.358,0.535,0.01,3.45,2],[40,0.337,-0.134,0.01,1.18,0],[40,0.541,-0.069,0.011,0.36,1],[40,0.263,0.704,0.009,2.02,2],[40,0.518,-0.122,0.015,0.98,0],[40,-0.009,0.72,0.011,1.86,1],[40,0.417,0.147,0.01,3.54,2],[40,0.003,-0.262,0.013,2.99,0],[40,-0.154,-0.527,0.015,6.1,1],[40,0.102,0.498,0.014,1.24,2],[40,-0.281,-0.013,0.013,5.65,0],[40,-0.093,0.237,0.011,0.94,1],[40,-0.532,0.255,0.01,5.19,2],[40,-0.701,-0.045,0.013,1.46,0],[40,-0.68,0.309,0.009,1.18,1],[40,0.659,-0.002,0.011,2.34,2],[40,0.008,-0.138,0.008,3.35,0],[40,0.055,-0.069,0.012,4.61,1],[40,-0.003,-0.778,0.012,3.51,2],[40,0.641,0.197,0.011,5.89,0]],"evandro":[[3,-0.52,-0.15,0.075,6.26,0],[3,0.426,0.516,0.095,3.6,1],[3,0.156,-0.721,0.078,2.89,2],[3,0.659,-0.187,0.09,3.51,0],[3,-0.391,0.592,0.094,4.66,1],[3,0.017,0.069,0.09,2.07,2],[3,0.019,-0.32,0.09,0.35,0],[3,-0.023,0.471,0.079,3.55,1],[3,-0.635,0.195,0.099,3.57,2],[3,-0.376,-0.506,0.089,0.82,0],[3,0.442,-0.46,0.083,2.63,1],[3,0.676,0.16,0.098,6.2,2],[3,0.063,0.723,0.098,2.38,0],[3,0.33,-0.14,0.078,0.73,1],[3,0.344,0.186,0.092,4.56,2],[3,-0.35,0.058,0.091,3.32,0],[3,-0.344,0.398,0.09,2.14,1],[3,0.209,-0.437,0.076,0.12,2],[3,-0.227,-0.255,0.086,6.08,0],[22,-0.472,-0.329,0.06,0.49,0],[22,-0.119,0.266,0.061,1.39,1],[22,0.604,0.313,0.033,5.86,2],[22,0.398,-0.566,0.053,0.1,0],[22,0.218,0.665,0.054,6.18,1],[22,0.267,0.0,0.063,1.93,2],[22,-0.579,0.44,0.048,3.62,0],[22,-0.03,-0.709,0.049,5.83,1],[22,-0.092,-0.268,0.056,4.27,2],[22,-0.474,0.006,0.037,5.9,0],[22,-0.191,0.594,0.051,4.87,1],[22,0.691,-0.181,0.037,2.0,2],[22,0.426,-0.311,0.061,6.25,0],[22,0.167,0.323,0.048,1.08,1],[22,0.457,0.577,0.046,4.04,2],[22,-0.683,0.217,0.047,2.15,0],[22,-0.039,-0.015,0.066,2.99,1],[22,-0.273,-0.537,0.058,0.19,2],[22,0.117,-0.495,0.047,5.4,0],[22,0.472,-0.016,0.057,3.38,1],[22,-0.351,0.386,0.034,0.94,2],[22,0.373,0.326,0.065,1.28,0],[22,-0.713,-0.053,0.056,1.27,1],[22,-0.233,-0.042,0.048,5.45,2],[40,0.078,-0.748,0.014,1.55,0],[40,-0.554,-0.032,0.014,3.69,1],[40,0.581,-0.262,0.017,3.17,2],[40,0.313,-0.408,0.017,3.78,0],[40,-0.096,0.623,0.008,3.6,1],[40,0.029,0.649,0.015,3.22,2],[40,0.123,0.434,0.011,4.95,0],[40,0.364,-0.146,0.01,3.91,1],[40,-0.401,-0.121,0.011,3.12,2],[40,0.155,0.305,0.009,5.89,0],[40,-0.189,0.602,0.013,5.89,1],[40,-0.644,-0.006,0.013,2.73,2],[40,-0.406,-0.27,0.01,2.47,0],[40,0.367,-0.333,0.013,3.14,1],[40,-0.393,0.259,0.016,5.52,2],[40,-0.568,-0.168,0.017,3.2,0],[40,-0.08,-0.018,0.01,5.57,1],[40,-0.246,-0.463,0.008,2.24,2],[40,0.497,0.444,0.013,0.94,0],[40,-0.414,0.32,0.011,0.75,1],[40,0.478,0.046,0.01,5.42,2],[40,-0.026,-0.549,0.008,2.99,0],[40,0.097,-0.325,0.011,2.84,1],[40,0.597,0.45,0.016,0.03,2],[40,-0.481,0.1,0.009,4.21,0],[40,-0.213,-0.599,0.015,4.88,1],[40,0.155,0.391,0.017,2.96,2],[40,0.02,-0.024,0.009,2.81,0],[40,0.371,0.175,0.009,2.59,1],[40,-0.624,0.132,0.015,0.6,2],[40,-0.262,-0.568,0.012,0.15,0],[40,0.585,-0.186,0.012,0.06,1],[40,0.493,0.055,0.01,5.68,2],[40,-0.508,0.521,0.013,3.33,0],[40,-0.09,0.215,0.014,6.13,1],[40,0.358,-0.109,0.014,2.36,2],[40,0.116,0.603,0.012,0.69,0],[40,-0.111,0.126,0.013,0.18,1],[40,-0.074,0.7,0.011,1.42,2],[40,-0.27,0.697,0.017,3.8,0],[40,-0.705,0.059,0.008,2.84,1],[40,-0.647,0.072,0.011,1.32,2],[40,-0.179,-0.377,0.015,5.14,0],[40,-0.044,0.482,0.014,3.06,1],[40,-0.153,0.76,0.017,4.29,2],[40,-0.071,0.401,0.014,3.92,0]],"numana":[[31,0.063,0.37,0.184,4.83,0],[31,0.121,-0.619,0.15,4.63,1],[31,-0.527,-0.165,0.174,0.41,2],[31,-0.549,0.356,0.172,2.32,0],[31,0.572,0.031,0.171,2.21,1],[31,0.157,-0.129,0.15,3.47,2],[31,-0.349,-0.53,0.152,2.71,0],[31,-0.174,-0.256,0.156,1.5,1],[31,-0.154,0.161,0.164,2.69,2],[31,0.505,-0.326,0.149,0.49,0],[31,-0.156,0.62,0.136,1.65,1],[31,0.179,0.603,0.136,3.65,2],[31,0.469,0.342,0.155,1.82,0],[39,0.362,-0.457,0.009,3.52,0],[39,0.457,-0.126,0.017,1.25,1],[39,0.592,0.065,0.009,0.63,2],[39,-0.38,-0.085,0.011,1.14,0],[39,-0.316,-0.474,0.009,5.21,1],[39,-0.179,-0.025,0.013,3.65,2],[39,-0.72,0.088,0.008,0.58,0],[39,0.152,-0.356,0.013,4.28,1],[39,0.155,0.184,0.017,0.76,2],[39,0.557,-0.035,0.01,5.52,0],[39,-0.175,0.741,0.009,2.43,1],[39,-0.344,-0.222,0.009,2.01,2],[39,0.527,-0.517,0.012,1.95,0],[39,-0.492,0.321,0.017,3.24,1],[39,-0.011,-0.294,0.015,1.85,2],[39,0.754,0.163,0.013,2.33,0],[39,0.238,0.192,0.018,3.63,1],[39,0.76,-0.115,0.013,2.31,2],[39,-0.347,-0.363,0.017,5.72,0],[39,-0.694,0.144,0.013,0.77,1],[39,-0.203,0.209,0.011,1.98,2],[39,0.268,-0.713,0.008,3.17,0],[39,-0.154,-0.15,0.015,0.44,1],[39,0.278,0.509,0.015,0.97,2],[39,-0.664,0.233,0.009,6.22,0],[39,-0.056,-0.247,0.01,3.53,1],[39,-0.495,0.469,0.012,5.06,2],[39,-0.542,0.088,0.009,2.29,0],[39,0.257,0.153,0.008,1.96,1],[39,-0.083,0.723,0.013,2.76,2],[39,-0.217,-0.424,0.016,2.98,0],[39,-0.315,-0.062,0.01,5.3,1],[39,-0.296,0.027,0.018,1.37,2],[39,0.323,0.313,0.015,4.76,0],[39,-0.366,-0.09,0.009,5.39,1],[39,0.643,0.38,0.01,1.43,2],[39,0.099,0.0,0.017,3.78,0],[39,0.057,-0.38,0.015,2.39,1],[39,-0.083,-0.57,0.012,0.54,2],[39,0.209,-0.403,0.015,3.27,0],[39,-0.113,0.762,0.01,5.34,1],[39,-0.696,0.113,0.01,2.05,2],[39,-0.281,0.349,0.018,0.14,0],[39,-0.593,-0.132,0.016,3.22,1],[39,0.218,0.369,0.018,0.13,2],[39,0.564,-0.036,0.012,0.6,0],[39,-0.543,0.218,0.014,4.1,1],[39,-0.667,0.177,0.012,2.28,2],[39,0.014,-0.583,0.013,5.41,0],[39,-0.06,0.353,0.018,3.02,1],[39,-0.392,0.567,0.017,2.46,2],[39,-0.169,0.596,0.016,4.1,0],[39,0.584,-0.144,0.011,4.01,1],[39,-0.044,0.254,0.011,1.3,2],[39,-0.371,0.588,0.013,2.52,0],[39,0.556,0.414,0.011,0.15,1],[39,-0.543,-0.532,0.01,1.54,2],[39,-0.449,0.291,0.013,1.0,0],[39,0.599,0.162,0.018,0.99,1],[39,0.184,0.246,0.017,1.29,2]],"sirolo":[[20,0.008,-0.022,0.078,4.72,0],[20,0.192,0.691,0.1,5.45,1],[20,-0.401,-0.61,0.113,5.78,2],[20,-0.555,0.435,0.107,3.39,0],[20,0.646,-0.039,0.092,0.55,1],[20,-0.532,-0.124,0.102,1.52,2],[20,0.165,-0.576,0.079,0.61,0],[20,-0.161,0.39,0.075,4.67,1],[20,0.369,0.301,0.103,4.53,2],[20,-0.664,0.141,0.096,2.52,0],[20,-0.129,0.717,0.094,2.21,1],[20,0.369,-0.254,0.087,3.84,2],[20,-0.306,0.07,0.085,0.09,0],[20,-0.227,-0.243,0.112,4.18,1],[20,0.432,-0.596,0.092,4.9,2],[20,-0.062,-0.515,0.1,4.35,0],[31,-0.09,0.182,0.184,2.03,0],[31,-0.506,-0.321,0.178,0.87,1],[31,0.577,0.11,0.174,3.58,2],[31,0.08,-0.595,0.135,2.86,0],[31,0.285,0.509,0.162,5.06,1],[31,-0.476,0.115,0.185,6.07,2],[31,-0.168,0.614,0.17,0.36,0],[31,0.471,-0.397,0.152,5.36,1],[11,0.309,0.019,0.075,0.8,0],[11,-0.362,0.616,0.066,0.14,1],[11,-0.2,-0.691,0.071,1.67,2],[11,-0.677,-0.267,0.064,0.7,0],[11,0.614,-0.392,0.075,1.97,1],[11,0.263,0.549,0.058,4.94,2],[11,-0.42,0.149,0.073,5.79,0],[11,-0.218,-0.231,0.066,0.83,1],[11,0.263,-0.534,0.077,3.16,2],[11,-0.02,0.076,0.077,6.22,0],[11,0.669,-0.063,0.074,0.68,1],[39,-0.749,0.18,0.014,2.87,0],[39,-0.239,0.423,0.009,1.17,1],[39,0.218,0.25,0.015,4.02,2],[39,0.598,0.35,0.017,0.37,0],[39,-0.49,-0.506,0.012,5.06,1],[39,0.314,-0.205,0.016,3.11,2],[39,-0.172,-0.539,0.011,6.12,0],[39,-0.534,0.187,0.011,4.72,1],[39,0.252,-0.412,0.009,5.15,2],[39,-0.057,0.525,0.009,3.57,0],[39,-0.63,-0.018,0.018,4.06,1],[39,-0.117,-0.636,0.009,2.24,2],[39,0.143,-0.038,0.012,5.79,0],[39,0.312,0.174,0.014,3.89,1],[39,-0.487,-0.437,0.009,6.24,2],[39,-0.35,-0.278,0.011,4.83,0],[39,-0.339,-0.645,0.01,1.47,1],[39,-0.674,-0.129,0.017,3.73,2],[39,-0.008,-0.659,0.011,4.08,0],[39,0.232,-0.63,0.016,1.71,1],[39,-0.317,-0.481,0.015,4.51,2],[39,-0.136,0.473,0.01,1.44,0],[39,-0.298,0.362,0.017,5.37,1],[39,-0.712,0.075,0.017,1.63,2],[39,-0.493,-0.312,0.018,6.15,0],[39,-0.349,0.68,0.016,4.53,1],[39,-0.439,-0.643,0.012,0.2,2],[39,0.462,-0.154,0.01,1.57,0],[39,-0.596,0.324,0.017,1.17,1],[39,0.664,-0.191,0.018,0.11,2],[39,0.065,-0.36,0.015,4.52,0],[39,0.608,0.432,0.011,5.94,1],[39,-0.628,-0.302,0.009,0.29,2],[39,0.374,-0.007,0.017,5.2,0],[39,0.214,-0.015,0.014,0.92,1],[39,0.532,-0.311,0.016,3.17,2],[39,0.29,0.129,0.013,0.18,0],[39,0.236,-0.683,0.014,0.04,1],[39,0.41,-0.041,0.017,0.44,2],[39,0.212,-0.126,0.012,2.83,0],[39,-0.025,0.438,0.016,2.15,1],[39,-0.525,0.286,0.017,2.44,2],[39,-0.728,-0.208,0.016,3.93,0],[39,-0.557,0.257,0.011,5.94,1],[39,0.587,-0.233,0.016,4.61,2],[39,0.055,-0.35,0.015,3.22,0],[39,0.275,-0.674,0.013,2.17,1],[39,0.064,0.267,0.014,0.58,2],[39,-0.66,0.106,0.017,1.67,0],[39,-0.23,0.422,0.018,5.42,1],[39,-0.321,0.044,0.017,6.07,2],[39,-0.338,0.331,0.017,3.06,0],[39,-0.003,0.629,0.014,3.32,1],[39,-0.098,0.339,0.01,4.17,2],[39,-0.238,0.532,0.017,2.74,0],[39,0.458,0.309,0.01,6.21,1],[39,-0.562,0.447,0.009,4.17,2],[39,0.003,-0.053,0.015,4.11,0],[39,0.746,0.093,0.014,2.28,1],[39,0.15,-0.103,0.01,1.68,2]],"loreto":[[20,0.173,0.284,0.092,4.05,0],[20,-0.458,-0.529,0.083,5.51,1],[20,0.434,-0.581,0.104,2.08,2],[20,-0.672,0.02,0.112,3.48,0],[20,-0.267,0.623,0.087,2.71,1],[20,0.616,-0.015,0.103,5.82,2],[20,-0.079,-0.155,0.082,4.52,0],[20,0.251,0.689,0.1,4.75,1],[20,0.531,0.401,0.108,6.18,2],[20,0.058,-0.621,0.1,0.46,0],[20,-0.334,0.175,0.082,3.03,1],[20,-0.444,-0.165,0.093,5.11,2],[20,0.376,-0.324,0.09,0.44,0],[20,0.261,-0.014,0.106,4.11,1],[20,0.68,-0.283,0.074,1.34,2],[20,-0.635,0.3,0.103,3.18,0],[20,-0.158,-0.52,0.1,5.42,1],[20,-0.473,0.478,0.085,1.14,2],[20,-0.645,-0.349,0.108,4.9,0],[20,0.093,-0.371,0.11,4.86,1],[20,-0.062,0.351,0.086,3.26,2],[20,0.459,0.168,0.087,5.76,0],[20,-0.311,-0.329,0.106,0.45,1],[22,-0.161,0.053,0.064,3.18,0],[22,0.196,-0.513,0.048,0.8,1],[22,0.707,0.201,0.045,4.51,2],[22,0.16,0.596,0.041,6.24,0],[22,-0.403,0.491,0.067,3.63,1],[22,-0.241,-0.459,0.053,2.72,2],[22,-0.628,-0.25,0.046,4.81,0],[22,0.191,-0.107,0.036,0.87,1],[22,-0.579,0.064,0.055,0.55,2],[22,0.547,-0.066,0.045,1.06,0],[22,-0.117,0.472,0.06,3.19,1],[22,0.135,0.344,0.036,6.23,2],[22,0.512,0.529,0.048,1.17,0],[22,0.502,-0.384,0.049,0.23,1],[22,0.411,0.205,0.065,0.45,2],[22,-0.431,-0.374,0.057,2.29,0],[22,0.117,0.097,0.054,2.44,1],[22,-0.09,-0.195,0.043,4.73,2],[22,-0.393,-0.104,0.06,5.02,0],[22,-0.262,0.662,0.065,3.2,1],[22,-0.053,-0.675,0.06,2.08,2],[22,-0.52,0.289,0.046,2.87,0],[22,-0.354,0.175,0.053,1.74,1],[22,0.187,-0.703,0.048,4.54,2]],"due-sorelle":[[33,-0.096,-0.15,0.055,2.69,0],[33,0.656,0.299,0.059,4.71,1],[33,-0.231,0.686,0.081,1.62,2],[33,0.293,-0.663,0.085,3.81,0],[33,-0.662,-0.28,0.075,1.86,1],[33,-0.603,0.317,0.072,2.74,2],[33,-0.352,-0.636,0.075,5.26,0],[33,0.026,0.308,0.086,2.91,1],[33,0.391,-0.109,0.071,5.42,2],[33,0.504,-0.415,0.057,3.5,0],[33,0.191,0.639,0.087,1.19,1],[33,-0.422,0.043,0.069,4.89,2],[32,-0.035,-0.725,0.08,2.44,0],[32,-0.372,0.404,0.093,6.13,1],[32,0.327,0.198,0.079,0.11,2],[32,-0.596,-0.424,0.074,1.12,0],[32,-0.141,-0.116,0.097,2.45,1],[32,0.621,-0.321,0.087,4.84,2],[32,-0.582,0.007,0.097,4.05,0],[32,0.003,0.597,0.092,0.65,1],[32,0.674,0.026,0.078,3.73,2],[17,-0.022,-0.447,0.092,0.51,0],[17,-0.142,0.381,0.085,3.11,1],[17,-0.591,-0.16,0.082,0.11,2],[17,0.564,-0.063,0.083,3.31,0],[17,0.49,0.489,0.08,3.65,1],[17,0.099,0.017,0.074,2.84,2],[17,-0.491,0.223,0.077,2.67,0],[17,0.358,-0.643,0.091,3.03,1],[17,-0.104,0.685,0.092,1.92,2],[17,-0.377,-0.421,0.08,0.56,0],[37,0.392,-0.54,0.009,5.48,0],[37,-0.35,0.082,0.006,3.41,1],[37,0.297,-0.444,0.005,0.93,2],[37,-0.676,-0.097,0.008,5.58,0],[37,0.1,0.119,0.01,1.69,1],[37,-0.299,0.07,0.008,3.83,2],[37,0.075,0.742,0.007,1.06,0],[37,0.445,0.62,0.006,0.79,1],[37,0.476,-0.275,0.006,4.06,2],[37,-0.124,-0.566,0.009,4.41,0],[37,-0.379,-0.196,0.008,5.18,1],[37,-0.063,0.288,0.005,0.38,2],[37,-0.758,0.059,0.009,0.07,0],[37,-0.169,-0.282,0.005,0.85,1],[37,0.236,-0.183,0.009,6.01,2],[37,-0.298,0.606,0.01,3.3,0],[37,0.535,0.02,0.006,3.69,1],[37,-0.424,-0.508,0.009,1.8,2],[37,0.344,-0.69,0.006,0.48,0],[37,-0.498,-0.448,0.005,6.1,1],[37,-0.231,-0.635,0.005,3.85,2],[37,0.254,-0.09,0.006,0.52,0],[37,0.353,0.265,0.009,2.37,1],[37,0.572,-0.507,0.005,2.68,2],[37,-0.299,-0.27,0.009,6.07,0],[37,-0.424,-0.05,0.01,0.53,1],[37,0.068,0.213,0.009,4.48,2],[37,0.205,-0.162,0.007,5.57,0],[37,-0.645,-0.353,0.007,5.45,1],[37,0.634,0.113,0.007,5.5,2],[37,0.178,-0.563,0.005,1.52,0],[37,-0.173,-0.635,0.009,2.11,1],[37,-0.711,-0.241,0.008,2.85,2],[37,0.359,0.054,0.008,0.53,0],[37,-0.388,0.526,0.009,2.34,1],[37,0.184,-0.207,0.007,0.44,2],[37,-0.131,-0.054,0.009,3.35,0],[37,0.134,-0.35,0.009,5.35,1],[37,-0.344,0.534,0.008,2.0,2],[37,-0.191,-0.109,0.005,2.88,0],[37,-0.295,0.363,0.01,5.23,1],[37,-0.198,-0.538,0.009,3.58,2],[37,-0.051,-0.417,0.005,1.59,0],[37,-0.102,-0.326,0.01,3.53,1],[37,0.7,0.028,0.006,0.35,2],[37,0.617,-0.255,0.005,3.32,0]],"monte-conero":[[4,-0.219,0.331,0.134,2.79,0],[4,0.483,-0.53,0.099,1.35,1],[4,-0.284,-0.505,0.129,1.14,2],[4,0.59,0.337,0.121,0.95,0],[4,0.18,-0.045,0.118,1.87,1],[4,-0.603,-0.062,0.136,6.23,2],[4,0.171,0.654,0.132,4.74,0],[4,-0.193,-0.038,0.123,6.22,1],[4,0.648,-0.1,0.126,0.29,2],[4,0.07,-0.412,0.129,6.22,0],[4,-0.379,0.632,0.126,3.24,1],[4,0.155,-0.702,0.102,3.38,2],[4,-0.635,0.31,0.131,1.43,0],[22,-0.445,0.135,0.067,5.14,0],[22,0.449,0.115,0.033,4.58,1],[22,-0.008,-0.612,0.061,5.57,2],[22,0.07,0.661,0.061,4.66,0],[22,0.406,-0.35,0.051,2.74,1],[22,0.496,0.515,0.059,0.77,2],[22,-0.46,0.578,0.035,2.48,0],[22,-0.485,-0.392,0.038,2.4,1],[22,-0.039,0.121,0.05,5.08,2],[22,-0.212,-0.215,0.043,4.58,0],[22,-0.664,-0.057,0.061,3.48,1],[22,0.219,0.363,0.051,2.87,2],[22,0.077,-0.362,0.05,2.8,0],[22,-0.127,0.428,0.05,6.21,1],[22,0.171,-0.106,0.067,3.26,2],[22,0.308,0.656,0.058,5.66,0],[22,0.643,-0.088,0.064,5.95,1],[34,-0.109,0.61,0.058,3.34,0],[34,-0.577,-0.241,0.049,1.76,1],[34,0.641,0.111,0.046,2.61,2],[34,0.006,-0.657,0.049,1.4,0],[34,0.015,-0.047,0.058,2.66,1],[34,0.512,-0.512,0.058,2.48,2],[34,-0.577,0.456,0.061,1.73,0],[34,0.39,0.566,0.046,4.42,1],[34,-0.474,-0.553,0.057,4.66,2],[34,-0.142,-0.339,0.06,0.31,0],[34,-0.63,0.141,0.059,1.49,1],[34,0.171,0.329,0.046,1.58,2],[34,-0.301,0.316,0.059,1.67,0],[34,0.703,-0.204,0.048,5.05,1],[34,0.357,0.09,0.059,3.97,2],[34,0.325,-0.262,0.063,2.66,0],[25,-0.212,0.475,0.09,5.92,0],[25,0.43,-0.435,0.072,2.3,1],[25,-0.564,-0.348,0.071,3.85,2],[25,0.373,0.085,0.061,2.98,0],[25,-0.113,-0.127,0.067,5.16,1],[25,-0.203,-0.542,0.072,4.03,2],[25,0.246,0.57,0.05,1.34,0],[25,-0.444,0.206,0.084,4.67,1],[25,0.021,0.217,0.074,1.47,2],[25,0.189,-0.229,0.086,0.63,0],[25,0.6,0.31,0.065,4.95,1],[25,0.069,-0.621,0.06,4.27,2]],"castelfidardo":[[29,0.069,0.127,0.164,4.72,0],[29,-0.47,-0.441,0.153,5.38,1],[29,0.149,-0.513,0.148,0.79,2],[29,0.649,-0.067,0.162,4.85,0],[29,-0.568,0.188,0.163,4.96,1],[29,-0.07,0.629,0.177,0.03,2],[29,-0.261,0.027,0.166,0.26,0],[29,0.328,0.492,0.189,3.71,1],[29,-0.429,0.486,0.15,1.33,2],[29,0.314,-0.123,0.187,5.27,0],[22,-0.128,-0.291,0.065,2.62,0],[22,0.599,0.235,0.034,5.69,1],[22,0.121,0.695,0.052,5.96,2],[22,-0.368,0.293,0.05,5.82,0],[22,-0.704,-0.174,0.039,1.97,1],[22,0.26,-0.673,0.046,6.0,2],[22,0.567,-0.16,0.051,0.55,0],[22,-0.028,0.083,0.055,6.2,1],[22,-0.148,-0.666,0.054,1.97,2],[22,0.234,-0.25,0.064,4.78,0],[22,-0.423,-0.462,0.035,1.19,1],[22,0.317,0.427,0.033,0.58,2],[22,-0.33,0.586,0.053,0.9,0],[22,-0.655,0.3,0.066,1.49,1],[22,-0.066,0.376,0.043,0.46,2],[22,0.279,0.179,0.058,4.07,0],[22,0.5,-0.432,0.047,3.15,1],[22,-0.329,0.007,0.045,3.42,2],[22,-0.576,0.049,0.039,5.69,0],[22,-0.371,-0.236,0.042,1.27,1],[22,0.099,-0.504,0.049,0.26,2],[22,-0.076,0.701,0.06,2.55,0],[12,0.032,-0.16,0.1,4.42,0],[12,0.477,0.386,0.124,4.18,1],[12,-0.251,0.4,0.115,0.15,2],[12,-0.355,-0.426,0.126,1.33,0],[12,0.533,-0.314,0.117,4.53,1],[12,0.14,-0.59,0.109,1.96,2],[12,-0.442,0.0,0.109,2.99,0],[12,0.098,0.513,0.108,5.99,1],[12,0.383,-0.04,0.107,4.88,2]],"azzurra":[[29,-0.343,-0.485,0.166,0.35,0],[29,0.023,0.626,0.155,3.72,1],[29,0.495,-0.347,0.161,5.05,2],[29,-0.631,0.148,0.148,2.8,0],[29,0.355,0.081,0.165,0.64,1],[29,-0.141,0.023,0.194,2.61,2],[29,-0.304,0.418,0.155,3.91,0],[29,-0.009,-0.606,0.169,2.3,1],[10,0.416,0.586,0.082,2.17,0],[10,0.102,-0.258,0.085,4.92,1],[10,-0.57,-0.054,0.088,5.29,2],[10,-0.261,0.479,0.088,0.6,0],[10,0.677,-0.137,0.078,5.02,1],[10,0.239,0.178,0.066,4.26,2],[10,-0.048,-0.699,0.07,2.87,0],[10,-0.155,0.059,0.08,4.98,1],[10,0.445,-0.509,0.079,5.68,2],[10,-0.372,-0.624,0.079,1.01,0],[10,0.596,0.183,0.069,2.35,1],[10,0.387,-0.169,0.089,4.24,2],[30,-0.608,-0.354,0.116,3.55,0],[30,0.076,0.371,0.094,4.2,1],[30,0.707,0.006,0.136,1.91,2],[30,0.016,-0.31,0.108,5.72,0],[30,-0.546,0.291,0.111,2.62,1],[30,0.371,-0.562,0.095,2.85,2],[30,0.333,-0.079,0.108,4.31,0],[30,-0.153,0.024,0.099,5.32,1],[30,0.533,0.409,0.126,3.61,2],[30,-0.224,0.631,0.114,3.44,0],[30,-0.316,-0.412,0.102,0.64,1],[30,0.155,0.684,0.126,4.32,2],[30,0.074,-0.57,0.103,5.86,0],[30,-0.655,-0.026,0.127,3.04,1]],"norcina":[[35,-0.264,-0.426,0.139,6.07,0],[35,0.339,0.467,0.141,1.53,1],[35,-0.326,0.303,0.117,1.61,2],[35,0.47,-0.279,0.114,4.38,0],[35,-0.572,-0.073,0.142,5.1,1],[35,0.151,-0.531,0.119,4.73,2],[35,-0.067,-0.044,0.135,3.31,0],[35,0.63,0.12,0.148,0.04,1],[35,-0.075,0.618,0.115,1.3,2],[3,-0.399,0.604,0.078,0.8,0],[3,0.479,-0.543,0.09,5.79,1],[3,0.348,0.143,0.097,0.22,2],[3,-0.603,-0.369,0.093,5.42,0],[3,-0.229,0.002,0.077,1.59,1],[3,-0.053,-0.635,0.084,6.11,2],[3,-0.702,0.193,0.092,1.63,0],[3,0.234,0.616,0.082,0.63,1],[3,0.162,-0.289,0.081,4.5,2],[3,0.671,-0.039,0.098,3.73,0],[3,0.032,0.319,0.099,0.18,1],[3,0.515,0.425,0.084,1.75,2],[3,-0.366,0.234,0.079,0.59,0],[3,-0.332,-0.363,0.081,0.05,1],[3,-0.658,-0.091,0.084,1.2,2],[3,0.245,-0.613,0.075,0.26,0],[22,-0.563,0.358,0.047,3.75,0],[22,-0.061,-0.332,0.053,0.09,1],[22,0.59,-0.408,0.044,4.6,2],[22,0.191,0.221,0.059,0.48,0],[22,-0.159,0.657,0.034,5.88,1],[22,0.372,0.603,0.036,6.09,2],[22,-0.651,-0.245,0.052,0.32,0],[22,0.57,0.001,0.041,2.19,1],[22,0.17,-0.702,0.037,3.0,2],[22,0.276,-0.1,0.045,0.52,0],[22,-0.349,0.002,0.065,0.74,1],[22,0.085,0.508,0.063,4.16,2],[22,0.271,-0.409,0.064,4.05,0],[22,-0.12,0.212,0.038,6.22,1],[22,-0.282,-0.524,0.055,0.51,2],[22,-0.665,0.037,0.05,4.15,0],[22,0.469,0.305,0.066,3.77,1],[22,-0.557,-0.481,0.056,1.39,2],[22,-0.315,0.342,0.057,1.48,0],[22,-0.212,-0.17,0.065,2.61,1],[25,0.031,-0.55,0.063,4.72,0],[25,-0.004,0.648,0.054,4.86,1],[25,-0.634,0.124,0.088,4.63,2],[25,0.608,0.124,0.071,3.1,0],[25,-0.113,-0.018,0.086,3.09,1],[25,-0.477,-0.476,0.078,5.94,2],[25,0.572,-0.306,0.064,0.42,0],[25,0.225,0.148,0.045,5.11,1],[25,-0.353,0.546,0.089,4.44,2],[25,0.48,0.43,0.057,6.22,0],[25,0.246,-0.279,0.05,5.53,1],[38,0.488,0.236,0.004,5.95,0],[38,-0.764,-0.013,0.008,5.69,1],[38,0.391,-0.056,0.004,2.74,2],[38,0.428,0.472,0.004,4.38,0],[38,-0.401,-0.442,0.004,3.85,1],[38,0.582,0.481,0.007,6.22,2],[38,-0.415,0.463,0.007,2.21,0],[38,-0.428,0.07,0.007,4.98,1],[38,0.426,0.006,0.005,2.88,2],[38,-0.046,0.372,0.004,5.99,0],[38,-0.269,-0.278,0.004,0.06,1],[38,0.126,-0.696,0.005,0.08,2],[38,0.276,0.112,0.007,2.64,0],[38,-0.048,-0.237,0.004,4.21,1],[38,0.204,-0.116,0.006,3.71,2],[38,0.247,-0.736,0.007,1.09,0],[38,0.244,-0.581,0.004,5.14,1],[38,0.505,-0.1,0.006,0.7,2],[38,-0.135,0.344,0.007,4.32,0],[38,-0.037,-0.589,0.008,2.19,1],[38,0.519,-0.543,0.008,6.08,2],[38,-0.166,-0.5,0.006,3.16,0],[38,0.089,0.208,0.005,5.33,1],[38,0.548,-0.339,0.006,1.0,2],[38,-0.257,0.583,0.007,4.34,0],[38,0.217,0.43,0.007,4.51,1],[38,-0.617,-0.174,0.006,1.39,2],[38,0.138,0.357,0.005,5.16,0],[38,-0.349,0.556,0.006,1.64,1],[38,0.621,0.104,0.007,1.34,2],[38,-0.458,0.376,0.005,3.21,0],[38,0.476,-0.568,0.004,5.82,1],[38,0.493,-0.292,0.006,0.44,2],[38,-0.455,0.483,0.008,1.83,0],[38,-0.368,-0.495,0.004,5.89,1],[38,0.137,-0.748,0.004,0.32,2],[38,-0.214,-0.482,0.004,4.04,0],[38,0.024,-0.486,0.008,3.58,1],[38,0.758,0.023,0.007,1.53,2],[38,0.448,0.534,0.006,5.98,0]],"carbonara":[[36,-0.354,0.191,0.152,5.5,0],[36,0.573,-0.166,0.128,4.12,1],[36,-0.067,-0.522,0.127,5.75,2],[36,0.319,0.494,0.155,5.25,0],[36,0.101,0.02,0.145,1.86,1],[36,-0.309,0.579,0.121,2.35,2],[36,-0.21,-0.176,0.13,1.1,0],[36,0.503,0.133,0.13,6.11,1],[36,0.289,-0.443,0.134,4.53,2],[36,-0.649,-0.111,0.122,6.05,0],[36,-0.048,0.291,0.114,5.37,1],[36,-0.591,0.119,0.157,2.78,2],[30,-0.451,-0.286,0.11,3.76,0],[30,0.353,-0.087,0.138,3.83,1],[30,0.101,0.493,0.139,6.25,2],[30,-0.333,0.245,0.104,5.91,0],[30,0.048,-0.567,0.124,2.51,1],[30,0.421,-0.53,0.108,6.25,2],[30,-0.609,0.038,0.137,4.05,0],[30,-0.089,-0.194,0.123,2.15,1],[30,0.705,-0.132,0.126,3.79,2],[30,0.611,0.334,0.099,2.99,0],[30,-0.261,0.628,0.121,1.66,1],[30,0.363,0.605,0.11,0.5,2],[30,0.098,0.11,0.129,0.28,0],[30,-0.228,-0.586,0.134,5.41,1],[30,0.194,-0.303,0.122,2.64,2],[30,0.421,0.145,0.14,0.59,0],[38,-0.133,-0.441,0.005,0.08,0],[38,-0.106,-0.766,0.005,1.1,1],[38,-0.149,-0.567,0.004,3.74,2],[38,-0.162,0.434,0.007,3.34,0],[38,-0.3,-0.664,0.007,0.48,1],[38,0.231,-0.308,0.008,5.26,2],[38,0.196,0.252,0.004,0.09,0],[38,0.403,-0.65,0.007,4.75,1],[38,0.369,-0.479,0.005,0.64,2],[38,0.582,-0.443,0.006,0.16,0],[38,-0.236,-0.519,0.006,3.31,1],[38,-0.603,-0.072,0.007,4.85,2],[38,-0.315,-0.541,0.006,2.66,0],[38,-0.406,0.503,0.004,5.65,1],[38,-0.395,-0.296,0.006,2.94,2],[38,-0.182,0.169,0.005,1.21,0],[38,-0.03,-0.744,0.007,2.0,1],[38,0.2,0.039,0.004,5.56,2],[38,0.1,0.566,0.005,1.29,0],[38,-0.558,0.138,0.008,3.77,1],[38,0.017,-0.731,0.006,1.9,2],[38,0.431,-0.287,0.007,5.14,0],[38,-0.386,0.452,0.006,5.25,1],[38,-0.141,-0.603,0.007,0.03,2],[38,-0.18,-0.001,0.006,1.91,0],[38,0.772,0.04,0.005,4.97,1],[38,0.641,0.202,0.007,2.72,2],[38,-0.212,0.328,0.006,5.56,0],[38,0.34,-0.244,0.005,2.6,1],[38,0.524,0.418,0.007,4.27,2],[38,-0.701,0.101,0.007,0.52,0],[38,-0.192,-0.386,0.008,1.69,1],[38,0.376,-0.311,0.007,4.37,2],[38,0.045,-0.67,0.007,5.68,0],[38,0.65,-0.405,0.007,5.04,1],[38,-0.448,-0.042,0.004,1.35,2],[38,-0.661,-0.183,0.007,2.09,0],[38,0.536,0.056,0.005,0.49,1],[38,-0.135,0.405,0.004,1.25,2],[38,-0.731,0.068,0.004,1.22,0]]}};
/* La scène 3D : une pizza en relief éclairée en direct, ses couches, ses ingrédients un par un, et son carton.
   WebGL2, sans bibliothèque. Repères : x à droite, y vers le fond, z vers le haut ; 1 = le rayon de la pizza. */
function creerScene(cv) {
  const gl = cv.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const COMMUN = `#version 300 es
precision highp float; precision highp int;
uniform mat3 uM; uniform vec2 uS, uO; uniform vec3 uL; uniform float uFeu; uniform vec3 uFond;
const float D = 7.;
vec4 proj(vec3 q) { vec3 v = uM * q; float w = D - v.z; return vec4(v.xy * D * uS + uO * w, (w * 21. - 40.) / 19., w); }
vec4 lin(vec4 t) { return vec4(pow(t.rgb / max(t.a, .004), vec3(2.2)), t.a); }
vec3 sortie(vec3 c) { c *= 1.13; c /= 1. + max(c - .72, 0.) * .75; c = pow(clamp(c, 0., 1.), vec3(1. / 2.2)); float g = dot(c, vec3(.333)); return clamp(g + (c - g) * 1.09, 0., 1.); }
`;
  const VP = COMMUN + `
in vec4 aP; uniform sampler2D uR; uniform vec2 uA; uniform vec4 uT; uniform float uSpin, uH; out vec2 vUv; out float vMur, vHaut; out vec3 vN;
float hauteur(vec2 u) { return textureLod(uR, .5 + clamp(u, .003, .997) * .5, 0.).r * .206; }
void main() {
  float a = mix(uA.x, uA.y, aP.y), s = sin(uSpin), c = cos(uSpin); vec2 p = aP.x * vec2(cos(a), sin(a)); vUv = .5 + .485 * p;
  float h = hauteur(vUv) * uH * (1. - aP.z); vec3 q = vec3(p.x, -p.y, h) * uT.w; q.xy = mat2(c, s, -s, c) * q.xy; q += uT.xyz;
  float sens = aP.y < .5 ? 1. : -1.; vec3 n = vec3(sin(a), cos(a), 0.) * sens; n.xy = mat2(c, s, -s, c) * n.xy; vN = uM * n; vMur = aP.w; vHaut = 1. - aP.z; gl_Position = proj(q);
}`;
  const FP = COMMUN + `
in vec2 vUv; in float vMur, vHaut; in vec3 vN; uniform sampler2D uC, uR; uniform float uSpin, uAl, uH, uCru; uniform vec3 uLl; out vec4 o;
vec2 q4(vec2 u, vec2 k) { return k * .5 + clamp(u, .003, .997) * .5; }
void main() {
  if (vMur > .5) {
    float k = clamp(dot(normalize(vN), uL) * .5 + .62, 0., 1.2); vec3 mie = mix(vec3(.88, .66, .36), vec3(.60, .20, .06), smoothstep(.72, .98, vHaut)); mie = mix(vec3(.52, .30, .12), mie, smoothstep(.0, .2, vHaut)); if (texture(uC, vUv).a < .5) discard; o = vec4(sortie(mie * k), 1.) * uAl; return; }
  vec4 t = lin(texture(uC, vUv)); if (t.a < .02) discard; t.rgb = mix(t.rgb, vec3(.80, .66, .44) * (.86 + .3 * dot(t.rgb, vec3(.33))), uCru);
  vec2 g = vec2(texture(uR, q4(vUv, vec2(0., 0.))).r, texture(uR, q4(vUv, vec2(1., 0.))).r) * 2. - 1.; float gloss = texture(uR, q4(vUv, vec2(0., 1.))).r, h = texture(uR, q4(vUv, vec2(1., 1.))).r * .206;
  vec3 n = vec3(g.x, -g.y, sqrt(max(1. - dot(g, g), .02))); float s = sin(uSpin), c = cos(uSpin); n.xy = mat2(c, s, -s, c) * n.xy; n = normalize(uM * n);
  float occ = 0.; vec2 pas = vec2(uLl.x, -uLl.y); float inc = uLl.z / max(length(pas), .05); pas = normalize(pas + 1e-5);
  for (int i = 1; i < 9; i++) { float d = float(i) * .0085; occ = max(occ, texture(uR, q4(vUv + pas * d * .485, vec2(1., 1.))).r * .206 - h - d * inc * .95); }
  float sh = smoothstep(.0, .022, occ), dif = max(dot(n, uL), 0.); vec3 hv = normalize(uL + vec3(0., 0., 1.)); float sp = max(dot(n, hv), 0.);
  vec3 r = reflect(vec3(0., 0., -1.), n); float fen = smoothstep(.12, .3, r.y) * smoothstep(.85, .55, r.y) * smoothstep(.62, .3, abs(r.x + .18));
  vec3 cle = mix(vec3(1.05, 1., .93), vec3(1.25, .62, .24), uFeu), amb = mix(vec3(.34) + uFond * .05, vec3(.30, .10, .04), uFeu);
  vec3 col = t.rgb * (amb + cle * 1.02 * dif * (1. - .62 * sh)) + (pow(sp, 46.) * .5 + pow(sp, 160.) * .7) * gloss * (1. - sh) * .62 * cle + fen * gloss * .085 * (1. - sh) * cle;
  col += t.rgb * vec3(1.6, .5, .12) * uFeu * (.12 + .5 * pow(1. - max(n.z, 0.), 2.));
  o = vec4(sortie(col), 1.) * smoothstep(.25, .75, t.a) * uAl;
}`;
  /* ingrédients : un petit carré bombé par morceau */
  const VI = COMMUN + `
in vec2 aQ; in vec3 iC; in vec4 iR; in vec4 iD; uniform float uOmbre, uSol; out vec2 vUv, vA; out float vAl, vLum, vFl;
vec3 tourne(vec3 v, vec4 q) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
void main() {
  vec3 p = vec3(aQ * 1.62, 0.); p.z = .22 * (p.x * p.x * .6 - p.y * p.y * .25) * step(iD.w, 90.); vec3 n = tourne(vec3(0., 0., 1.), iR); vec3 q = tourne(p * iD.x, iR) + iC; vAl = iD.z; vFl = iD.w;
  if (uOmbre > .5) { float z = max(iC.z - uSol, 0.); q.z = uSol + .004; q.xy += vec2(.55, -.6) * z * .8; vAl *= .42 * exp(-z * 2.6); vFl = 1.6 + z * 5.; }
  vec3 nv = uM * n; vLum = .60 + .52 * abs(dot(nv, uL)) + (nv.z < 0. ? -.16 : 0.); float c = iD.y; vA = aQ; vUv = (vec2(mod(c, COLS), floor(c / COLS)) + .5 + vec2(aQ.x, -aQ.y) * .47) / vec2(COLS, LIGS); gl_Position = proj(q);
}`.replace(/COLS/g, POSES.cols + '.').replace(/LIGS/g, POSES.lig + '.');
  const FI = COMMUN + `
in vec2 vUv, vA; in float vAl, vLum, vFl; uniform sampler2D uC; uniform float uOmbre; out vec4 o;
void main() { vec4 t = lin(texture(uC, vUv, vFl)); if (uOmbre > .5) { float a = t.a * vAl; o = vec4(vec3(.10, .03, .0) * a, a); return; }
  vec3 cle = mix(vec3(1.), vec3(1.2, .6, .3), uFeu); float a = smoothstep(.12, .7 + vFl * .1, t.a) * vAl; o = vec4(sortie(t.rgb * vLum * cle), 1.) * a; }`;
  /* carton, ombre au sol, braises */
  const VB = COMMUN + `
in vec3 aB; in vec3 aN; in vec2 aU; uniform vec4 uT; uniform float uCh, uSpin; uniform int uQuoi; out vec2 vUv; out vec3 vN, vP;
void main() { vec3 q = aB, n = aN; if (uCh > -9.) { float s = sin(uCh), c = cos(uCh); vec2 k = vec2(q.y - 1.1, q.z); q.yz = vec2(1.1 + k.x * c + k.y * s, .27 - k.x * s + k.y * c); n = vec3(n.x, n.y * c + n.z * s, -n.y * s + n.z * c); }
  float a = sin(uSpin), b = cos(uSpin); q.xy = mat2(b, a, -a, b) * q.xy; n.xy = mat2(b, a, -a, b) * n.xy; vP = q; q = q * uT.w + uT.xyz; vN = uM * n; vUv = aU; gl_Position = proj(q); }`;
  const FB = COMMUN + `
in vec2 vUv; in vec3 vN, vP; uniform sampler2D uC; uniform float uAl; uniform int uQuoi; out vec4 o;
void main() {
  if (uQuoi == 1) { float d = length(vUv * 2. - 1.), a = smoothstep(1., .42, d); a = a * a * .55 * uAl; o = vec4(vec3(.09, .02, .0) * a, a); return; }
  bool dehors = gl_FrontFacing; vec3 n = normalize(dehors ? vN : -vN); float k = .55 + .5 * max(dot(n, uL), 0.); vec2 e = min(vUv, 1. - vUv); float bord = smoothstep(.0, .16, min(e.x, e.y));
  vec3 c = dehors ? (uQuoi == 2 ? lin(texture(uC, vUv)).rgb : vec3(.93, .92, .90)) : vec3(.62, .40, .19) * (.62 + .38 * bord); if (!dehors) c *= .96 + .04 * sin(vUv.x * 260.);
  o = vec4(sortie(c * k * 1.02), 1.) * uAl; }`;
  const VE = COMMUN + `in vec3 aE; uniform float uT0, uPx; out float vA; void main() { float t = fract(aE.z + uT0 * (.10 + .12 * aE.y)); vec2 p = vec2(aE.x * 2. - 1. + .10 * sin(t * 9. + aE.y * 20.), -1.1 + 2.3 * t); gl_Position = vec4(p, 0., 1.); gl_PointSize = uPx * (1.4 + 4.5 * aE.y * aE.y); vA = uFeu * smoothstep(0., .12, t) * smoothstep(1., .45, t); }`;
  const FE = COMMUN + `in float vA; out vec4 o; void main() { float d = length(gl_PointCoord * 2. - 1.), a = exp(-d * d * 4.5) * vA; o = vec4(vec3(1., .46, .12) * a, a * .35); }`;
  const prog = (v, f, at) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; p.u = n => u[n] ??= gl.getUniformLocation(p, n); return p; };
  let PP, PI, PB, PE; try { PP = prog(VP, FP, ['aP']); PI = prog(VI, FI, ['aQ', 'iC', 'iR', 'iD']); PB = prog(VB, FB, ['aB', 'aN', 'aU']); PE = prog(VE, FE, ['aE']); } catch (e) { console.warn(e.message); return null; }
  const tampon = (d, t = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  /* un huitième de pizza */
  const NR = 64, NA = 24, v = [], ix = []; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) v.push(i / NR, j / NA, 0, 0);
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } const nHaut = ix.length;
  for (const u of [0, 1]) { const d = v.length / 4; for (let i = 0; i <= NR; i++) v.push(i / NR, u, 0, 1, i / NR, u, 1, 1); for (let i = 0; i < NR; i++) { const a = d + i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); tampon(new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); tampon(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER);
  /* morceaux */
  const G = 6, g = [], gi = []; for (let i = 0; i <= G; i++) for (let j = 0; j <= G; j++) g.push(j / G * 2 - 1, i / G * 2 - 1); for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const a = i * (G + 1) + j; gi.push(a, a + 1, a + G + 1, a + 1, a + G + 2, a + G + 1); }
  const vaoI = gl.createVertexArray(), MAXI = 400, inst = new Float32Array(MAXI * 11), bufI = gl.createBuffer(); gl.bindVertexArray(vaoI); tampon(new Float32Array(g)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); tampon(new Uint16Array(gi), gl.ELEMENT_ARRAY_BUFFER);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufI); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW); [[1, 3, 0], [2, 4, 12], [3, 4, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o); gl.vertexAttribDivisor(i, 1); });
  /* carton : quatre points dans le sens direct vu de dehors */
  const B = [], face = (...p) => { const [a, b, c, d] = p, n = (() => { const u = a.map((_, i) => b[i] - a[i]), w = a.map((_, i) => d[i] - a[i]), x = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...x); return x.map(q => q / l); })(), P = q => [...p[q], ...n, ...[[0, 1], [1, 1], [1, 0], [0, 0]][q]]; [0, 1, 2, 0, 2, 3].forEach(q => B.push(...P(q))); }, e = 1.1, z = .27;
  face([-e, e, 0], [e, e, 0], [e, -e, 0], [-e, -e, 0]); face([-e, -e, 0], [e, -e, 0], [e, -e, z], [-e, -e, z]); face([e, -e, 0], [e, e, 0], [e, e, z], [e, -e, z]); face([e, e, 0], [-e, e, 0], [-e, e, z], [e, e, z]); face([-e, e, 0], [-e, -e, 0], [-e, -e, z], [-e, e, z]);
  const f0 = B.length / 8; face([-e, -e, 0], [e, -e, 0], [e, e, 0], [-e, e, 0]); const f1 = B.length / 8; face([-e, -e, -.2], [e, -e, -.2], [e, -e, 0], [-e, -e, 0]); face([e, -e, -.2], [e, e, -.06], [e, e, 0], [e, -e, 0]); face([-e, e, -.06], [-e, -e, -.2], [-e, -e, 0], [-e, e, 0]);
  const f2 = B.length / 8; const q = 1.42; face([-q, -q, 0], [q, -q, 0], [q, q, 0], [-q, q, 0]); const f3 = B.length / 8;
  const vaoB = gl.createVertexArray(); gl.bindVertexArray(vaoB); tampon(new Float32Array(B)); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); });
  const nE = 110, vaoE = gl.createVertexArray(); gl.bindVertexArray(vaoE); tampon(new Float32Array(Array.from({ length: nE * 3 }, Math.random))); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  /* textures */
  const ani = gl.getExtension('EXT_texture_filter_anisotropic');
  const image = async u => { const im = new Image(); im.decoding = 'async'; im.src = u; await im.decode(); return im; };
  const poser = (im, gris) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !gris); gris ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); if (!gris) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gris ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); if (ani && !gris) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
  const charge = async (u, gris) => { const im = await image(u); try { return poser(im, gris); } catch { const b = URL.createObjectURL(await (await fetch(u)).blob()); try { return poser(await image(b), gris); } finally { URL.revokeObjectURL(b); } } };
  const cache = new Map();
  const S = { prete: false, perdue: false,
    matiere(id) { let m = cache.get(id); if (m) { cache.delete(id); cache.set(id, m); return m; } m = { ok: false }; m.p = Promise.all([charge(IMG('relief/' + id + '-c')), charge(IMG('relief/' + id + '-r'), true)]).then(([c, r]) => { Object.assign(m, { c, r, ok: true }); S.sale = true; }); m.p.catch(() => cache.delete(id)); cache.set(id, m);
      if (cache.size > 14) for (const [k, x] of cache) if (k[0] !== '_' && x.ok && k !== id) { gl.deleteTexture(x.c); gl.deleteTexture(x.r); cache.delete(k); break; } return m; },
    async divers() { [S.ing, S.couv] = await Promise.all([charge(IMG('relief/ingredients')), charge(IMG('relief/couvercle'))]); S.sale = true; } };
  cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); S.perdue = true; S.surPerte?.(); });

  /* ---------- dessin ---------- */
  let W = 1, H = 1, dpr = 1; S.taille = (w, h) => { dpr = Math.min(devicePixelRatio || 1, 2); W = w; H = h; const a = Math.round(w * dpr), b = Math.round(h * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; } S.sale = true; };
  const LV = [-.50, .58, .64], norme = a => { const l = Math.hypot(...a); return a.map(x => x / l); }; let vue, lum = norme(LV), feu = 0, fond = [0, 0, 0];
  /* caméra : centre et rayon en pixels, inclinaison et roulis en radians */
  S.vue = (cx, cy, r, inc, rou = 0) => { const c = Math.cos(inc), s = Math.sin(inc), a = Math.cos(rou), b = Math.sin(rou); vue = { M: [a, -s * b, -c * b, 0, c, -s, b, s * a, c * a], S: [2 * r / W, 2 * r / H], O: [2 * cx / W - 1, 1 - 2 * cy / H], cx, cy, r }; };
  S.ecran = (x, y, h) => { const M = vue.M, X = M[0] * x + M[3] * y + M[6] * h, Y = M[1] * x + M[4] * y + M[7] * h, Z = M[2] * x + M[5] * y + M[8] * h, w = 7 - Z; return [vue.cx + X * 7 * vue.r / w, vue.cy - Y * 7 * vue.r / w]; };
  S.lumiere = (dx, dy, f, bg) => { lum = norme([LV[0] + dx, LV[1] + dy, LV[2]]); feu = f; if (f) lum = norme([lum[0] * (1 - f) + .1 * f, lum[1] * (1 - f) + .8 * f, lum[2] * (1 - f) + .5 * f]); fond = bg; };
  const commun = p => { gl.useProgram(p); gl.uniformMatrix3fv(p.u('uM'), false, vue.M); gl.uniform2fv(p.u('uS'), vue.S); gl.uniform2fv(p.u('uO'), vue.O); gl.uniform3fv(p.u('uL'), lum); gl.uniform1f(p.u('uFeu'), feu); gl.uniform3fv(p.u('uFond'), fond); };
  const tex = (p, n, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u(n), i); };
  S.debut = () => { gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true); };
  S.profondeur = () => gl.clear(gl.DEPTH_BUFFER_BIT);
  /* parts : k => [dx, dy, dz, échelle] ou null si la part est partie */
  S.pizza = (m, { spin = 0, alpha = 1, parts, z = 0, relief = 1, e = 1, cru = 0 } = {}) => {
    if (!m?.ok) return; commun(PP); gl.bindVertexArray(vaoP); tex(PP, 'uC', 0, m.c); tex(PP, 'uR', 1, m.r); gl.uniform1f(PP.u('uSpin'), spin); gl.uniform1f(PP.u('uAl'), alpha); gl.uniform1f(PP.u('uH'), relief); gl.uniform1f(PP.u('uCru'), cru);
    const M = vue.M, L = [M[0] * lum[0] + M[1] * lum[1] + M[2] * lum[2], M[3] * lum[0] + M[4] * lum[1] + M[5] * lum[2], M[6] * lum[0] + M[7] * lum[1] + M[8] * lum[2]], s = Math.sin(spin), c = Math.cos(spin); gl.uniform3f(PP.u('uLl'), c * L[0] + s * L[1], -s * L[0] + c * L[1], L[2]);
    for (let k = 0; k < 8; k++) { const q = parts ? parts(k) : [0, 0, 0, 1]; if (!q) continue; const a = k * Math.PI / 4 - Math.PI / 2; gl.uniform2f(PP.u('uA'), a - (parts ? 0 : .002), a + Math.PI / 4 + (parts ? 0 : .002)); gl.uniform4f(PP.u('uT'), q[0], q[1], q[2] + z, q[3] * e); gl.drawElements(gl.TRIANGLES, parts ? ix.length : nHaut, gl.UNSIGNED_SHORT, 0); }
  };
  S.ombre = (x, y, h, ech, al) => { commun(PB); gl.bindVertexArray(vaoB); gl.uniform1i(PB.u('uQuoi'), 1); gl.uniform1f(PB.u('uCh'), -10); gl.uniform1f(PB.u('uSpin'), 0); gl.uniform4f(PB.u('uT'), x, y, h, ech); gl.uniform1f(PB.u('uAl'), al); gl.depthMask(false); gl.drawArrays(gl.TRIANGLES, f2, f3 - f2); gl.depthMask(true); };
  S.carton = (z, ouvert, al = 1, spin = 0, partie = 0) => { commun(PB); gl.bindVertexArray(vaoB); gl.uniform4f(PB.u('uT'), 0, 0, z, 1); gl.uniform1f(PB.u('uAl'), al); gl.uniform1f(PB.u('uSpin'), spin); tex(PB, 'uC', 0, S.couv); if (partie !== 2) { gl.uniform1f(PB.u('uCh'), -10); gl.uniform1i(PB.u('uQuoi'), 0); gl.drawArrays(gl.TRIANGLES, 0, f0); } if (partie !== 1) { gl.uniform1f(PB.u('uCh'), ouvert); gl.uniform1i(PB.u('uQuoi'), 2); gl.drawArrays(gl.TRIANGLES, f0, f1 - f0); gl.uniform1i(PB.u('uQuoi'), 0); gl.drawArrays(gl.TRIANGLES, f1, f2 - f1); } };
  S.braises = t => { if (feu < .01) return; commun(PE); gl.bindVertexArray(vaoE); gl.uniform1f(PE.u('uT0'), t); gl.uniform1f(PE.u('uPx'), 2.2 * dpr); gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, nE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); };
  /* L : [x, y, z, qx, qy, qz, qw, taille, case, opacité, flou] ; du fond vers l'avant */
  S.morceaux = (L, sol = null, prof = true) => {
    if (!S.ing || !L.length) return; const M = vue.M, d = a => M[2] * a[0] + M[5] * a[1] + M[8] * a[2]; L.sort((a, b) => d(a) - d(b)); if (L.length > MAXI) L.length = MAXI; L.forEach((a, i) => inst.set(a, i * 11));
    commun(PI); gl.bindVertexArray(vaoI); gl.bindBuffer(gl.ARRAY_BUFFER, bufI); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, L.length * 11)); tex(PI, 'uC', 0, S.ing); gl.depthMask(false); if (!prof) gl.disable(gl.DEPTH_TEST);
    if (sol !== null) { gl.uniform1f(PI.u('uOmbre'), 1); gl.uniform1f(PI.u('uSol'), sol); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, L.length); } gl.uniform1f(PI.u('uOmbre'), 0); gl.drawElementsInstanced(gl.TRIANGLES, gi.length, gl.UNSIGNED_SHORT, 0, L.length); gl.depthMask(true); gl.enable(gl.DEPTH_TEST);
  };
  return S;
}
/* quaternions : lacet autour de z, puis bascule autour d'un axe horizontal */
const quat = (lacet, axe, angle) => { const c = Math.cos(lacet / 2), s = Math.sin(lacet / 2), k = Math.cos(angle / 2), l = Math.sin(angle / 2), x = Math.cos(axe) * l, y = Math.sin(axe) * l; return [x * c + y * s, y * c - x * s, k * s, k * c]; };
/* Al Taglio : toutes les informations du restaurant, au même endroit pour les trois sites.
   Changer un prix ou un horaire ici suffit, puis relancer outils/construire.mjs */
const LIEU = {
  nom: 'Al Taglio', rue: '28, rue des Bains', cp: 'L-1212', ville: 'Luxembourg', quartier: 'Ville-Haute',
  tel: '+352621155810', telAffiche: '+352 621 155 810', insta: 'al_taglio.lux',
  fiche: 'https://maps.app.goo.gl/3unHFRzW1LsdknXcA',
  adresseCarte: 'Al Taglio, 28 Rue des Bains, 1212 Luxembourg'
};
/* minutes depuis minuit ; au-delà de 1440, la fermeture a lieu le lendemain (1620 = 3 h du matin). 0 = dimanche */
const HORAIRES = {
  1: [[720, 900], [1020, 1320]], 2: [[720, 900], [1020, 1320]], 3: [[720, 900], [1020, 1320]], 4: [[720, 900], [1020, 1320]],
  5: [[720, 900], [1020, 1620]], 6: [[720, 1620]], 0: [[720, 1320]]
};
/* ingrédient : [fr, en, de, pt] */
const ING = {
  tomate: ['sauce tomate', 'tomato sauce', 'Tomatensauce', 'molho de tomate'],
  fdl: ['mozzarella fior di latte', 'fior di latte mozzarella', 'Mozzarella Fior di Latte', 'mozzarella fior di latte'],
  basilic: ['basilic', 'basil', 'Basilikum', 'manjericão'],
  anchois: ['anchois', 'anchovies', 'Sardellen', 'anchovas'],
  ail: ['ail', 'garlic', 'Knoblauch', 'alho'],
  origan: ['origan', 'oregano', 'Oregano', 'orégãos'],
  champignons: ['champignons', 'mushrooms', 'Champignons', 'cogumelos'],
  jambon: ['jambon cuit', 'cooked ham', 'Kochschinken', 'fiambre'],
  olives: ['olives noires', 'black olives', 'schwarze Oliven', 'azeitonas pretas'],
  artichauts: ['artichauts', 'artichokes', 'Artischocken', 'alcachofras'],
  scamorza: ['scamorza fumée', 'smoked scamorza', 'geräucherte Scamorza', 'scamorza fumada'],
  chevre: ['chèvre', 'goat cheese', 'Ziegenkäse', 'queijo de cabra'],
  gorgonzola: ['gorgonzola', 'gorgonzola', 'Gorgonzola', 'gorgonzola'],
  salami: ['salami piquant', 'spicy salami', 'scharfe Salami', 'salame picante'],
  thon: ['thon', 'tuna', 'Thunfisch', 'atum'],
  oignon: ['oignon rouge', 'red onion', 'rote Zwiebel', 'cebola roxa'],
  crevettes: ['crevettes', 'prawns', 'Garnelen', 'camarões'],
  courgettes: ['courgettes', 'courgettes', 'Zucchini', 'curgetes'],
  saucisse: ['saucisse', 'Italian sausage', 'Salsiccia', 'salsicha italiana'],
  patate: ['pommes de terre', 'potatoes', 'Kartoffeln', 'batatas'],
  parmesan: ['parmesan', 'parmesan', 'Parmesan', 'parmesão'],
  romarin: ['romarin', 'rosemary', 'Rosmarin', 'alecrim'],
  aubergine: ['aubergine', 'aubergine', 'Aubergine', 'beringela'],
  poivrons: ['poivrons', 'peppers', 'Paprika', 'pimentos'],
  cerises: ['tomates cerises', 'cherry tomatoes', 'Kirschtomaten', 'tomate-cereja'],
  parme: ['jambon de Parme', 'Parma ham', 'Parmaschinken', 'presunto de Parma'],
  roquette: ['roquette', 'rocket', 'Rucola', 'rúcula'],
  grana: ['grana', 'grana', 'Grana', 'grana'],
  mortadelle: ['mortadelle', 'mortadella', 'Mortadella', 'mortadela'],
  burrata: ['burrata', 'burrata', 'Burrata', 'burrata'],
  pistache: ['pistache', 'pistachio', 'Pistazien', 'pistácio'],
  pesto: ['pesto de pistache', 'pistachio pesto', 'Pistazienpesto', 'pesto de pistácio'],
  wurstel: ['wurstel', 'frankfurter', 'Würstchen', 'salsicha de Frankfurt'],
  pecorino: ['pecorino', 'pecorino', 'Pecorino', 'pecorino'],
  bacon: ['bacon', 'bacon', 'Bacon', 'bacon'],
  safran: ['safran', 'saffron', 'Safran', 'açafrão'],
  saumon: ['saumon fumé', 'smoked salmon', 'Räucherlachs', 'salmão fumado'],
  ricotta: ['ricotta', 'ricotta', 'Ricotta', 'ricota'],
  mer: ['fruits de mer', 'seafood', 'Meeresfrüchte', 'marisco'],
  cepes: ['cèpes', 'porcini', 'Steinpilze', 'boletos'],
  noix: ['noix', 'walnuts', 'Walnüsse', 'nozes'],
  carbonara: ['sauce carbonara', 'carbonara sauce', 'Carbonara-Sauce', 'molho carbonara'],
  truffe: ['sauce à la truffe', 'truffle sauce', 'Trüffelsauce', 'molho de trufa'],
  poivre: ['poivre', 'black pepper', 'Pfeffer', 'pimenta-preta']
};
/* numéros européens des allergènes affichés sur la carte du restaurant */
const ALLERGENES = {
  1: ['gluten', 'gluten', 'Gluten', 'glúten'], 2: ['crustacés', 'crustaceans', 'Krebstiere', 'crustáceos'],
  3: ['œufs', 'eggs', 'Eier', 'ovos'], 4: ['poisson', 'fish', 'Fisch', 'peixe'],
  7: ['lait', 'milk', 'Milch', 'leite'], 8: ['fruits à coque', 'nuts', 'Schalenfrüchte', 'frutos de casca rija'],
  14: ['mollusques', 'molluscs', 'Weichtiere', 'moluscos']
};
/* id, nom, allergènes, ingrédients, prix normale, prix maxi, prix de la part (null = pas à la part) */
const CARTE = [
  ['margherita', 'Margherita', [1, 7], 'tomate fdl basilic', 10, 20, 2.5],
  ['marinara', 'Marinara', [1, 4], 'tomate anchois ail origan', 10, 20, 2.5],
  ['prosciutto-funghi', 'Prosciutto cotto e funghi', [1, 7], 'tomate fdl champignons jambon', 14, 28, 3.5],
  ['4-stagioni', '4 Stagioni', [1, 7], 'tomate fdl jambon champignons olives artichauts', 16, 32, 4],
  ['4-formaggi', '4 Formaggi', [1, 7], 'fdl scamorza chevre gorgonzola', 18, 36, 4.5],
  ['diavola', 'Diavola', [1, 7], 'tomate fdl salami', 12, 28, 3.5],
  ['tonno', 'Tonno', [1, 4, 7], 'tomate fdl thon artichauts oignon', 15, 30, 3.8],
  ['gamberetti-zucchine', 'Gamberetti e zucchine', [1, 2, 7], 'fdl crevettes courgettes', 20, 40, 5],
  ['patate-salsiccia', 'Patate e salsiccia', [1, 7], 'fdl saucisse patate parmesan romarin', 17, 34, 4.2],
  ['vegetariana', 'Vegetariana', [1, 7], 'tomate fdl courgettes aubergine oignon champignons poivrons cerises', 17, 34, 4.2],
  ['parma', 'Parma', [1, 7], 'fdl parme roquette grana', 20, 40, 5],
  ['mortadella', 'Mortadella', [1, 7, 8], 'fdl mortadelle burrata pistache pesto', 20, 40, 5],
  ['patate-wurstel', 'Patate e wurstel', [1, 7], 'tomate fdl wurstel patate romarin', 14, 28, 3.5],
  ['capricciosa', 'Capricciosa', [1, 7], 'tomate fdl champignons jambon artichauts olives', 16, 32, 4],
  ['anconetana', 'Anconetana', [1, 7], 'fdl scamorza pecorino patate bacon', 20, 40, 5],
  ['evandro', 'Evandro', [1, 7], 'fdl safran pecorino champignons saucisse', 20, 40, 5],
  ['numana', 'Numana', [1, 4, 7, 8], 'fdl safran saumon pistache', 20, 40, 5],
  ['sirolo', 'Sirolo', [1, 4, 7, 8], 'tomate fdl poivrons saumon ricotta pistache', 20, 40, 5],
  ['loreto', 'Loreto', [1, 7], 'tomate fdl poivrons saucisse', 17, 34, 4.2],
  ['due-sorelle', 'Due Sorelle', [1, 2, 14], 'tomate mer origan', 20, 40, 5],
  ['monte-conero', 'Monte Conero', [1, 7, 8], 'fdl parmesan cepes saucisse noix', 20, 40, 5],
  ['castelfidardo', 'Castelfidardo', [1, 7, 8], 'fdl pesto saucisse burrata', 20, 40, 5],
  ['azzurra', 'Azzurra', [1, 7, 8], 'fdl gorgonzola pesto bacon', 20, 40, 5],
  ['norcina', 'Norcina', [1, 7], 'fdl parmesan champignons saucisse truffe poivre', 20, 40, 5],
  ['carbonara', 'Carbonara', [1, 3, 7], 'fdl carbonara bacon poivre', 20, 40, null]
].map(([id, nom, al, ing, normale, maxi, part], i) => ({ n: i + 1, id, nom, al, ing: ing.split(' '), normale, maxi, part }));
const PRIX_TROIS_GOUTS = 40;
/* Heure de Luxembourg, ouverture, prix, liens. Aucune dépendance. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
let LANGUE = 'fr'; const LANGUES = ['fr', 'en', 'de', 'pt'], LOCALE = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', pt: 'pt-PT' };
const tr = l => l[LANGUES.indexOf(LANGUE)] ?? l[0];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NB = '\u00a0';
const euro = (v, l = LANGUE) => { const s = Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', l === 'en' ? '.' : ','); return l === 'en' ? '€' + s : s + NB + '€'; };
const nomsIng = (p, l = LANGUE) => { const t = p.ing.map(k => ING[k][LANGUES.indexOf(l)]).join(', '); return t[0].toUpperCase() + t.slice(1); };
const vegetarienne = p => !p.ing.some(k => ['anchois', 'jambon', 'salami', 'thon', 'crevettes', 'saucisse', 'parme', 'mortadelle', 'wurstel', 'bacon', 'saumon', 'mer', 'carbonara'].includes(k));
/* Horloge : ?maintenant=2027-01-02T01:30 permet de voir le site à une autre heure (heure de Luxembourg). */
const FIGE = (() => { try { return new URLSearchParams(location.search || window.RECHERCHE || '').get('maintenant'); } catch { return null; } })();
function horloge(d) {
  if (!d && FIGE) { const [, a, m, j, h, mi] = FIGE.match(/(\d+)-(\d+)-(\d+)T(\d+):(\d+)/).map(Number); return { a, m, j, js: new Date(Date.UTC(a, m - 1, j)).getUTCDay(), min: h * 60 + mi }; }
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Luxembourg', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d || new Date()).map(x => [x.type, +x.value]));
  return { a: p.year, m: p.month, j: p.day, js: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), min: p.hour * 60 + p.minute };
}
const jourPlus = (t, n) => { const d = new Date(Date.UTC(t.a, t.m - 1, t.j + n)); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate(), js: d.getUTCDay(), min: 0 }; };
/* ouvert ? jusqu'à quand ? sinon, prochaine ouverture : { dans: nombre de jours, a: minutes } */
function etat(t = horloge()) {
  for (const [, f] of HORAIRES[(t.js + 6) % 7]) if (f > 1440 && t.min < f - 1440) return { ouvert: true, fin: f - 1440, reste: f - 1440 - t.min, veille: true };
  for (const [d, f] of HORAIRES[t.js]) if (t.min >= d && t.min < f) return { ouvert: true, fin: f, reste: f - t.min };
  for (let n = 0; n < 8; n++) for (const [d] of HORAIRES[(t.js + n) % 7]) if (n || d > t.min) return { ouvert: false, dans: n, a: d, js: (t.js + n) % 7 };
}
function heure(m, l = LANGUE) {
  m %= 1440; const h = Math.floor(m / 60), k = m % 60, kk = String(k).padStart(2, '0');
  if (l === 'en') { const x = h % 12 || 12; return (h === 0 && !k ? 'midnight' : h === 12 && !k ? 'noon' : x + (k ? ':' + kk : '') + NB + (h < 12 ? 'am' : 'pm')); }
  if (l === 'de') return h + (k ? ':' + kk : '') + NB + 'Uhr';
  if (l === 'pt') return h + 'h' + (k ? kk : '');
  return h === 0 && !k ? 'minuit' : h + NB + 'h' + (k ? NB + kk : '');
}
const JOURS = { fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], de: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'], pt: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'] };
const nomJour = (js, l = LANGUE) => JOURS[l][js];
const plage = ([d, f], l = LANGUE) => l === 'en' ? heure(d, l) + '–' + heure(f, l) : l === 'de' ? heure(d, l).replace(NB + 'Uhr', '') + '–' + heure(f, l) : l === 'pt' ? heure(d, l) + '–' + heure(f, l) : heure(d, l) + ' – ' + heure(f, l);
/* phrases d'état : { titre, suite } */
function phraseEtat(e = etat(), l = LANGUE) {
  const nuit = e.ouvert && (e.veille || e.fin > 1440);
  if (e.ouvert) {
    const h = heure(e.fin, l);
    const T = { fr: ['Ouvert', `jusqu’à ${h}${nuit ? ' du matin' : ''}`], en: ['Open', `until ${h}`], de: ['Geöffnet', `bis ${h}${nuit ? ' morgens' : ''}`], pt: ['Aberto', `até às ${h}${nuit ? ' da manhã' : ''}`] }[l];
    return { titre: T[0], suite: T[1], urgent: e.reste <= 30 };
  }
  const h = heure(e.a, l), j = nomJour(e.js, l);
  const S = { fr: e.dans === 0 ? `ouvre à ${h}` : e.dans === 1 ? `ouvre demain à ${h}` : `ouvre ${j} à ${h}`, en: e.dans === 0 ? `opens at ${h}` : e.dans === 1 ? `opens tomorrow at ${h}` : `opens ${j} at ${h}`, de: e.dans === 0 ? `öffnet um ${h}` : e.dans === 1 ? `öffnet morgen um ${h}` : `öffnet ${j} um ${h}`, pt: e.dans === 0 ? `abre às ${h}` : e.dans === 1 ? `abre amanhã às ${h}` : `abre ${j} às ${h}` }[l];
  return { titre: { fr: 'Fermé', en: 'Closed', de: 'Geschlossen', pt: 'Fechado' }[l], suite: S };
}
/* jours fériés au Luxembourg : l'horaire peut changer, le site le signale */
function ferie(t = horloge()) {
  const { a } = t, x = a % 19, b = Math.floor(a / 100), c = a % 100, d = (19 * x + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((x + 11 * d + 22 * e) / 451) + 114;
  const p = Date.UTC(a, Math.floor(f / 31) - 1, f % 31 + 1), z = n => { const q = new Date(p + n * 864e5); return (q.getUTCMonth() + 1) + '-' + q.getUTCDate(); };
  const F = { '1-1': ['Jour de l’an', 'New Year’s Day', 'Neujahr', 'Ano Novo'], [z(1)]: ['Lundi de Pâques', 'Easter Monday', 'Ostermontag', 'Segunda-feira de Páscoa'], '5-1': ['Fête du Travail', 'Labour Day', 'Tag der Arbeit', 'Dia do Trabalhador'], '5-9': ['Journée de l’Europe', 'Europe Day', 'Europatag', 'Dia da Europa'], [z(39)]: ['Ascension', 'Ascension Day', 'Christi Himmelfahrt', 'Ascensão'], [z(50)]: ['Lundi de Pentecôte', 'Whit Monday', 'Pfingstmontag', 'Segunda-feira de Pentecostes'], '6-23': ['Fête nationale', 'National Day', 'Nationalfeiertag', 'Dia Nacional'], '8-15': ['Assomption', 'Assumption Day', 'Mariä Himmelfahrt', 'Assunção'], '11-1': ['Toussaint', 'All Saints’ Day', 'Allerheiligen', 'Todos os Santos'], '12-25': ['Noël', 'Christmas Day', 'Weihnachten', 'Natal'], '12-26': ['Saint-Étienne', 'St Stephen’s Day', 'Stephanstag', 'Dia de Santo Estêvão'] };
  return F[t.m + '-' + t.j] || null;
}
/* avis à afficher si aujourd'hui ou demain est férié */
function avisFerie(l = LANGUE) {
  const t = horloge(), i = LANGUES.indexOf(l);
  for (const n of [0, 1]) { const f = ferie(jourPlus(t, n)); if (f) return [n ? `Demain, ${f[0]} : les horaires peuvent changer. Un appel suffit pour vérifier.` : `${f[0]} : les horaires peuvent changer aujourd’hui. Un appel suffit pour vérifier.`, `${n ? 'Tomorrow is' : 'Today is'} ${f[1]}: hours may change. A quick call will confirm.`, `${n ? 'Morgen ist' : 'Heute ist'} ${f[2]}: Die Öffnungszeiten können abweichen. Rufen Sie kurz an.`, `${n ? 'Amanhã' : 'Hoje'}, ${f[3]}: o horário pode mudar. Basta ligar para confirmar.`][i]; }
  return '';
}
const LIENS = {
  tel: 'tel:' + LIEU.tel,
  google: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(LIEU.adresseCarte),
  apple: 'https://maps.apple.com/?daddr=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  waze: 'https://waze.com/ul?navigate=yes&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg'),
  insta: 'https://www.instagram.com/' + LIEU.insta + '/', fiche: LIEU.fiche,
  carte: 'https://maps.google.com/maps?output=embed&z=16&q=' + encodeURIComponent('28 Rue des Bains, 1212 Luxembourg')
};
const sms = texte => `sms:${LIEU.tel}?&body=${encodeURIComponent(texte)}`;
async function copier(texte) {
  try { await navigator.clipboard.writeText(texte); return true; } catch {
    const z = document.createElement('textarea'); z.value = texte; z.style.cssText = 'position:fixed;opacity:0'; document.body.append(z); z.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } z.remove(); return ok;
  }
}
const memoire = { lire(k) { try { return JSON.parse(localStorage.getItem('altaglio.' + k)); } catch { return null; } }, ecrire(k, v) { try { localStorage.setItem('altaglio.' + k, JSON.stringify(v)); } catch { } } };
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/* en démonstration, on montre le SMS au lieu d'écrire au vrai restaurant */
function envoyerSms(txt) {
  if (!APERCU) { location.href = sms(txt); return; }
  const d = document.createElement('dialog'); d.setAttribute('aria-label', 'SMS de démonstration');
  d.style.cssText = 'border:0;border-radius:16px;padding:24px;width:min(440px,92vw);max-height:88dvh;overflow:auto;background:#fff;color:#17191A;font:400 17px/1.45 inherit';
  d.innerHTML = `<p style="font-weight:700;font-size:20px;line-height:1.25">Voici le SMS que le restaurant recevra</p><pre style="font:500 16px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;margin:16px 0;padding:16px;border-radius:14px;background:#EEF1F1;color:#17191A">${esc(txt)}</pre><p>Démonstration : rien n’est envoyé. Une fois le site en ligne, ce texte s’ouvre dans Messages, prêt à partir.</p><button style="margin-top:18px;min-height:50px;width:100%;border-radius:10px;background:#17191A;color:#fff;font-weight:700">Compris</button>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.querySelector('button').onclick = () => d.close(); d.showModal();
}
if (typeof APERCU !== 'undefined' && APERCU) document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="sms:"]'); if (a) { e.preventDefault(); envoyerSms(decodeURIComponent(a.getAttribute('href').split('body=')[1] || '')); } });
/* PIZZAS_RENDUES : les 25 illustrations sont utilisées */
/* ---------- réglages à valider avec le restaurant ---------- */
const REGLAGES = {
  preparation: 20,        // minutes entre la commande et le premier retrait proposé
  livraison: false,       // true : ajoute « En livraison » et le champ adresse
  paiementLien: true,     // le restaurant répond au SMS avec son lien de paiement (Payconiq, SumUp, Stripe…)
  whatsapp: false         // true si le numéro répond aussi sur WhatsApp
};
/* ordre des langues : fr, en, de, pt */
const TX = {
  saut: ['Aller à la carte', 'Skip to the menu', 'Zur Karte springen', 'Saltar para a ementa'], n2: ['Réserver', 'Book', 'Reservieren', 'Reservar'], n3: ['Venir', 'Visit', 'Anfahrt', 'Visitar'],
  h1: ['Al Taglio, pizza à la part, 28 rue des Bains à Luxembourg', 'Al Taglio, pizza by the slice, 28 rue des Bains, Luxembourg', 'Al Taglio, Pizza im Stück, 28 rue des Bains in Luxemburg', 'Al Taglio, pizza à fatia, 28 rue des Bains, Luxemburgo'],
  menu: ['Menu', 'Menu', 'Menü', 'Menu'], n_carte: ['La carte', 'The menu', 'Speisekarte', 'A ementa'], preced: ['Pizza précédente', 'Previous pizza', 'Vorherige Pizza', 'Pizza anterior'], suiv: ['Pizza suivante', 'Next pizza', 'Nächste Pizza', 'Pizza seguinte'],
  geste: ['Descendez pour l’ouvrir', 'Scroll to open it up', 'Scrollen und hineinschauen', 'Desça para a abrir'],
  aj_part: ['Ajouter la part', 'Add a slice', 'Ein Stück dazu', 'Adicionar a fatia'], aj_normale: ['Ajouter l’entière', 'Add a whole one', 'Ganze Pizza dazu', 'Adicionar a inteira'], aj_maxi: ['Ajouter la maxi', 'Add a maxi', 'Maxi dazu', 'Adicionar a maxi'],
  couche: ['couche par couche.', 'layer by layer.', 'Schicht für Schicht.', 'camada a camada.'], pate: ['la pâte', 'the dough', 'der Teig', 'a massa'],
  f_four: ['Au four.', 'Into the oven.', 'Ab in den Ofen.', 'Para o forno.'], f_four_p: ['La pâte gonfle, les bords dorent.', 'The dough puffs up, the crust turns golden.', 'Der Teig geht auf, der Rand wird goldbraun.', 'A massa cresce, a borda fica dourada.'],
  f_coupe: ['Huit parts.', 'Eight slices.', 'Acht Stücke.', 'Oito fatias.'], f_boite: ['Et dans la boîte.', 'And into the box.', 'Und ab in die Schachtel.', 'E para a caixa.'], f_boite_p: ['Choisissez le format, elle rejoint votre commande.', 'Pick a size and it joins your order.', 'Größe wählen, und sie kommt in Ihre Bestellung.', 'Escolha o tamanho e ela junta-se à encomenda.'],
  h_carte: ['Les vingt-cinq.', 'All twenty-five.', 'Alle 25.', 'As vinte e cinco.'], e_t: ['J’ai envie de…', 'I’m craving…', 'Ich habe Lust auf…', 'Apetece-me…'], e_p: ['Touchez une fois pour en avoir, deux fois pour l’éviter.', 'Tap once to include it, twice to avoid it.', 'Einmal tippen: mit. Zweimal tippen: ohne.', 'Toque uma vez para incluir, duas para evitar.'], avec: ['avec', 'with', 'mit', 'com'], sans: ['sans', 'without', 'ohne', 'sem'],
  t_pers: ['Personnes', 'People', 'Personen', 'Pessoas'], t_veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'], s_m: ['Maxis trois goûts', 'Three-flavour maxis', 'Maxis, drei Sorten', 'Maxis de três sabores'], s_p: ['À la part', 'By the slice', 'Stückweise', 'À fatia'], t_style: ['Servies comment ?', 'Served how?', 'Wie serviert?', 'Servidas como?'],
  b_mettre: ['Mettre dans ma boîte', 'Put it in my box', 'In meine Schachtel', 'Pôr na minha caixa'], b_autre: ['Une autre idée', 'Another idea', 'Andere Idee', 'Outra ideia'], voir3d: ['La voir en 3D', 'See it in 3D', 'In 3D ansehen', 'Ver em 3D'], h_maint: ['Revenir à maintenant', 'Back to now', 'Zurück zu jetzt', 'Voltar a agora'],
  avis_p: ['Vous avez goûté ? Votre photo aide ceux qui hésitent devant la vitre.', 'Tried it? Your photo helps people still hesitating at the window.', 'Schon probiert? Ihr Foto hilft allen, die noch vor der Theke überlegen.', 'Já provou? A sua foto ajuda quem ainda hesita diante da montra.'], avis_b: ['Donner mon avis sur Google', 'Leave a Google review', 'Auf Google bewerten', 'Deixar opinião no Google'],
  b_combien: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'], b_filtrer: ['Filtrer', 'Filter', 'Filtern', 'Filtrar'],
  f_cherche: ['Chercher', 'Search', 'Suchen', 'Procurar'], f_ph: ['Truffe, chèvre, saumon…', 'Truffle, goat cheese, salmon…', 'Trüffel, Ziegenkäse, Lachs…', 'Trufa, queijo de cabra, salmão…'], f_evite: ['Je ne veux pas de', 'I avoid', 'Ohne', 'Sem'],
  f_gluten: ['Toutes les pâtes contiennent du gluten. Allergie sévère : appelez-nous avant de commander.', 'All our dough contains gluten. Severe allergy: call us before ordering.', 'Jeder Teig enthält Gluten. Bei schwerer Allergie bitte vorher anrufen.', 'Todas as massas contêm glúten. Alergia grave: ligue antes de encomendar.'],
  h_boite: ['Votre boîte', 'Your box', 'Ihre Schachtel', 'A sua caixa'], fermer: ['Fermer', 'Close', 'Schließen', 'Fechar'], vide: ['Elle est vide. Touchez + sur une pizza : la part vient se ranger ici.', 'It’s empty. Tap + on a pizza: the slice lands here.', 'Noch leer. Tippen Sie bei einer Pizza auf +: Das Stück landet hier.', 'Está vazia. Toque em + numa pizza: a fatia vem para aqui.'],
  total: ['Total', 'Total', 'Summe', 'Total'], l_mode: ['Vous la prenez comment ?', 'How would you like it?', 'Wie möchten Sie sie?', 'Como prefere?'], emporter: ['À emporter', 'Takeaway', 'Zum Mitnehmen', 'Para levar'], place: ['Sur place', 'Eat in', 'Hier essen', 'Comer cá'], livraison: ['En livraison', 'Delivery', 'Lieferung', 'Entrega'],
  l_adresse: ['Adresse de livraison', 'Delivery address', 'Lieferadresse', 'Morada de entrega'], l_quand: ['Pour quand ?', 'When for?', 'Für wann?', 'Para quando?'], l_jour: ['Jour', 'Day', 'Tag', 'Dia'], l_heure: ['Heure', 'Time', 'Uhrzeit', 'Hora'], l_nom: ['Votre prénom', 'Your first name', 'Ihr Vorname', 'O seu nome'], l_note: ['Un mot pour la cuisine (facultatif)', 'A note for the kitchen (optional)', 'Hinweis für die Küche (optional)', 'Uma nota para a cozinha (opcional)'],
  l_paie: ['Vous payez comment ?', 'How will you pay?', 'Wie zahlen Sie?', 'Como paga?'], comptoir: ['Au comptoir', 'At the counter', 'An der Theke', 'No balcão'], lien: ['Par lien sécurisé', 'By secure link', 'Per sicherem Link', 'Por link seguro'],
  p_lien: ['Le restaurant vous envoie le lien par SMS avec sa confirmation.', 'The restaurant texts you the link with its confirmation.', 'Das Restaurant schickt den Link per SMS mit der Bestätigung.', 'O restaurante envia o link por SMS com a confirmação.'],
  b_sms: ['Commander par SMS', 'Order by text', 'Per SMS bestellen', 'Encomendar por SMS'], p_sms: ['Votre téléphone ouvre un SMS déjà écrit, en français pour la cuisine. Vous l’envoyez, le restaurant vous répond.', 'Your phone opens a ready-written text, in French for the kitchen. You send it, the restaurant replies.', 'Ihr Handy öffnet eine fertige SMS, auf Französisch für die Küche. Sie senden sie ab, das Restaurant antwortet.', 'O telemóvel abre um SMS já escrito, em francês para a cozinha. Envia, e o restaurante responde.'],
  b_ticket: ['Lire le message', 'Read the message', 'Nachricht lesen', 'Ler a mensagem'], b_cticket: ['Copier le message', 'Copy the message', 'Nachricht kopieren', 'Copiar a mensagem'], copie: ['Copié', 'Copied', 'Kopiert', 'Copiado'],
  h_table: ['Une table ?', 'A table?', 'Ein Tisch?', 'Uma mesa?'], b_resa: ['Demander la table par SMS', 'Request the table by text', 'Tisch per SMS anfragen', 'Pedir a mesa por SMS'], p_resa: ['La table est à vous quand le restaurant a répondu oui.', 'The table is yours once the restaurant says yes.', 'Der Tisch gehört Ihnen, sobald das Restaurant zusagt.', 'A mesa é sua quando o restaurante responder que sim.'],
  h_vrai: ['Le comptoir, en vrai.', 'The counter, for real.', 'Die Theke, in echt.', 'O balcão, ao vivo.'], ville: ['L-1212 Luxembourg, Ville-Haute', 'L-1212 Luxembourg, Upper Town', 'L-1212 Luxemburg, Oberstadt', 'L-1212 Luxemburgo, Cidade Alta'], b_copier: ['Copier l’adresse', 'Copy the address', 'Adresse kopieren', 'Copiar a morada'], h_heures: ['Horaires', 'Opening hours', 'Öffnungszeiten', 'Horário'], credit: ['Site réalisé par', 'Website by', 'Website von', 'Site feito por'], b_voir: ['Voir la boîte', 'Open the box', 'Schachtel öffnen', 'Ver a caixa'],
  m_part: ['À la part', 'By the slice', 'Stückweise', 'À fatia'], m_normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], m_maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'], m_trois: ['Trois goûts', 'Three flavours', 'Drei Sorten', 'Três sabores'],
  i_part: ['Chaque + coupe une part. Huit parts remplissent une boîte.', 'Each + cuts a slice. Eight slices fill a box.', 'Jedes + schneidet ein Stück ab. Acht Stücke füllen eine Schachtel.', 'Cada + corta uma fatia. Oito fatias enchem uma caixa.'], i_normale: ['Une pizza entière, un seul goût.', 'One whole pizza, one flavour.', 'Eine ganze Pizza, eine Sorte.', 'Uma pizza inteira, um sabor.'], i_maxi: ['Huit parts, un seul goût.', 'Eight slices, one flavour.', 'Acht Stücke, eine Sorte.', 'Oito fatias, um só sabor.'], i_trois: ['Choisissez trois pizzas, elles se partagent une maxi.', 'Pick three pizzas to share one maxi.', 'Wählen Sie drei Pizzen für eine Maxi.', 'Escolha três pizzas para uma maxi.'],
  toutes: ['Toutes', 'All', 'Alle', 'Todas'], rosse: ['À la tomate', 'With tomato', 'Mit Tomate', 'Com tomate'], bianche: ['Sans tomate', 'No tomato', 'Ohne Tomate', 'Sem tomate'], veg: ['Sans viande ni poisson', 'No meat or fish', 'Ohne Fleisch und Fisch', 'Sem carne nem peixe'], mer: ['De la mer', 'From the sea', 'Aus dem Meer', 'Do mar'],
  aucune: ['Aucune pizza ne correspond.', 'No pizza matches.', 'Keine Pizza passt.', 'Nenhuma pizza corresponde.'], effacer: ['Tout effacer', 'Clear all', 'Alles löschen', 'Limpar tudo'], pas_part: ['Entière ou maxi seulement', 'Whole or maxi only', 'Nur ganz oder Maxi', 'Só inteira ou maxi'],
  choisir: ['Choisir', 'Choose', 'Wählen', 'Escolher'], ajouter: ['Ajouter', 'Add', 'Hinzufügen', 'Adicionar'], hasard: ['Au hasard', 'Surprise me', 'Zufällig', 'Ao acaso'], gout: ['Goût', 'Flavour', 'Sorte', 'Sabor'], retirer: ['Retirer', 'Remove', 'Entfernen', 'Retirar'], ajoutee: ['ajoutée', 'added', 'hinzugefügt', 'adicionada'],
  asap: ['Dès que possible', 'As soon as possible', 'So bald wie möglich', 'Logo que possível'], nuit: ['Cette nuit', 'Tonight', 'Heute Nacht', 'Esta noite'], auj: ['Aujourd’hui', 'Today', 'Heute', 'Hoje'], demain: ['Demain', 'Tomorrow', 'Morgen', 'Amanhã'], matin: ['du matin', '', 'morgens', 'da manhã'],
  prix_en: { part: ['La part', 'Slice', 'Stück', 'Fatia'], normale: ['Entière', 'Whole', 'Ganz', 'Inteira'], maxi: ['Maxi', 'Maxi', 'Maxi', 'Maxi'] }, allerg: ['Allergènes', 'Allergens', 'Allergene', 'Alergénios'],
  manque_nom: ['Il manque votre prénom : le restaurant s’en sert pour appeler votre commande.', 'Please add your first name: the restaurant uses it to call your order.', 'Bitte Ihren Vornamen angeben, damit die Bestellung aufgerufen werden kann.', 'Falta o seu nome: o restaurante usa-o para chamar a encomenda.'], manque_adr: ['Il manque l’adresse de livraison.', 'Please add the delivery address.', 'Bitte die Lieferadresse angeben.', 'Falta a morada de entrega.'], manque_nom_r: ['Il manque votre nom.', 'Please add your name.', 'Bitte Ihren Namen angeben.', 'Falta o seu nome.'],
  env_t: ['Il reste à appuyer sur envoyer.', 'Now press send.', 'Jetzt noch auf Senden tippen.', 'Falta carregar em enviar.'], env_p: ['Le SMS est prêt dans votre téléphone. La commande est prise en compte quand le restaurant vous répond.', 'The text is ready on your phone. Your order counts once the restaurant replies.', 'Die SMS liegt bereit. Die Bestellung gilt, sobald das Restaurant antwortet.', 'O SMS está pronto. A encomenda conta quando o restaurante responder.'], env_re: ['Rouvrir le SMS', 'Open the text again', 'SMS erneut öffnen', 'Reabrir o SMS'], env_vider: ['Vider la boîte', 'Empty the box', 'Schachtel leeren', 'Esvaziar a caixa'], env_mod: ['Modifier la commande', 'Change the order', 'Bestellung ändern', 'Alterar a encomenda'],
  qr_t: ['Terminez sur votre téléphone', 'Finish on your phone', 'Am Handy abschließen', 'Termine no telemóvel'], qr_p: ['Visez ce code avec l’appareil photo : le SMS s’ouvre déjà écrit. Il reste à l’envoyer.', 'Point your camera at this code: the text opens ready-written. Just send it.', 'Code mit der Kamera scannen: Die SMS öffnet sich fertig geschrieben. Nur noch senden.', 'Aponte a câmara para este código: o SMS abre já escrito. Basta enviar.'], qr_ouvrir: ['Ouvrir un SMS ici', 'Open a text here', 'SMS hier öffnen', 'Abrir um SMS aqui'],
  c_t: ['On est combien ?', 'How many are we?', 'Wie viele sind wir?', 'Quantos somos?'], c_faim: ['Et on a faim ?', 'And how hungry?', 'Und der Hunger?', 'E a fome?'], c_1: ['Un peu', 'A little', 'Ein bisschen', 'Pouca'], c_2: ['Normal', 'Normal', 'Normal', 'Normal'], c_3: ['Très', 'Very', 'Groß', 'Muita'],
  resa_ph: [(p, j, h, n) => `Une table pour ${p}, ${j} à ${h}, au nom de ${n}.`, (p, j, h, n) => `A table for ${p}, ${j} at ${h}, under the name ${n}.`, (p, j, h, n) => `Ein Tisch für ${p}, ${j} um ${h}, auf den Namen ${n}.`, (p, j, h, n) => `Uma mesa para ${p}, ${j} às ${h}, em nome de ${n}.`]
};
const T = k => tr(TX[k]), P = id => CARTE.find(p => p.id === id), img = id => IMG('pizzas/' + id), $S = s => `<svg class="i"><use href="#i-${s}"/></svg>`;
const POLI = { fr: n => n === 1 ? '1 personne' : n + NB + 'personnes', en: n => n === 1 ? '1 person' : n + ' people', de: n => n === 1 ? '1 Person' : n + ' Personen', pt: n => n === 1 ? '1 pessoa' : n + ' pessoas' };
/* un secteur de pizza : image masquée entre deux angles */
const sec = (id, a, n, extra = '') => `<img class="sec" src="${img(id)}" alt="" width="520" height="520" style="--a:${a}deg;--n:${n}deg;${extra}">`;
const large = matchMedia('(min-width:1080px)');
/* une couleur par pizza ; 1 = texte blanc, 0 = texte foncé */
const TEINTES = { margherita: ['#12813F', 1], marinara: ['#1D4FA3', 1], 'prosciutto-funghi': ['#F6AFA6', 0], '4-stagioni': ['#F26B3A', 0], '4-formaggi': ['#FFD65A', 0], diavola: ['#D4161C', 1], tonno: ['#8CC6E8', 0], 'gamberetti-zucchine': ['#F78C6B', 0], 'patate-salsiccia': ['#F2C14E', 0], vegetariana: ['#5B2A6E', 1], parma: ['#1F6F54', 1], mortadella: ['#F7A6B5', 0], 'patate-wurstel': ['#F5A623', 0], capricciosa: ['#0F6E6A', 1], anconetana: ['#143F73', 1], evandro: ['#FFB703', 0], numana: ['#0B7285', 1], sirolo: ['#C92C66', 1], loreto: ['#A8201A', 1], 'due-sorelle': ['#0A63B0', 1], 'monte-conero': ['#2F4F2C', 1], castelfidardo: ['#A5C64B', 0], azzurra: ['#2C6CCB', 1], norcina: ['#2A211C', 1], carbonara: ['#FFCF3F', 0] };
const FONCE = '#1B1410', teinte = id => `--f:${TEINTES[id][0]};--e:${TEINTES[id][1] ? '#fff' : FONCE}`;
/* sept pizzas portent le nom d'un lieu de la côte du Conero */
const COTE = {
  anconetana: ['« D’Ancône », la capitale des Marches et son grand port.', '“From Ancona”, the capital of the Marche and its great port.', '„Aus Ancona“, der Hauptstadt der Marken mit ihrem großen Hafen.', '«De Ancona», capital das Marcas e do seu grande porto.'],
  'monte-conero': ['572 mètres de forêt qui tombent droit dans l’Adriatique.', '572 metres of forest falling straight into the Adriatic.', '572 Meter Wald, die steil in die Adria abfallen.', '572 metros de floresta a cair a pique no Adriático.'],
  'due-sorelle': ['« Les deux sœurs », deux rochers blancs côte à côte dans l’eau.', '“The two sisters”, two white rocks side by side in the sea.', '„Die zwei Schwestern“, zwei weiße Felsen im Meer.', '«As duas irmãs», dois rochedos brancos lado a lado no mar.'],
  sirolo: ['Un village perché sur la falaise, face à l’Adriatique.', 'A village perched on the cliff above the Adriatic.', 'Ein Dorf auf der Klippe über der Adria.', 'Uma aldeia no alto da falésia, sobre o Adriático.'],
  numana: ['Un petit port et des plages, au pied du mont Conero.', 'A small harbour and beaches below Monte Conero.', 'Ein kleiner Hafen und Strände am Fuß des Monte Conero.', 'Um pequeno porto e praias aos pés do Monte Conero.'],
  castelfidardo: ['La ville de l’accordéon, sur une colline près de la mer.', 'The accordion town, on a hill near the sea.', 'Die Stadt des Akkordeons, auf einem Hügel nahe am Meer.', 'A cidade do acordeão, numa colina perto do mar.'],
  loreto: ['Une colline et sa basilique, au bout de la côte.', 'A hill and its basilica, at the end of the coast.', 'Ein Hügel mit Basilika am Ende der Küste.', 'Uma colina e a sua basílica, no fim da costa.']
};
/* ingrédient de la carte -> morceaux dessinés */
const SPR = { anchois: ['anchois'], ail: ['ail'], basilic: ['basilic'], origan: ['origan'], champignons: ['champignon'], jambon: ['jambon'], olives: ['olives'], artichauts: ['artichaut'], scamorza: ['scamorza'], chevre: ['chevre'], gorgonzola: ['gorgonzola'], salami: ['salami'], thon: ['thon'], oignon: ['oignon'], crevettes: ['crevette'], courgettes: ['courgette'], saucisse: ['saucisse'], patate: ['patates'], parmesan: ['copeaux', 'rape'], romarin: ['romarin'], aubergine: ['aubergine'], poivrons: ['poivrons'], cerises: ['cerises'], parme: ['parme'], roquette: ['roquette'], grana: ['copeaux'], mortadelle: ['mortadelle'], burrata: ['burrata'], pistache: ['pistache'], pesto: ['pesto'], wurstel: ['wurstel'], pecorino: ['rape'], bacon: ['bacon'], saumon: ['saumon'], ricotta: ['ricotta'], mer: ['calamars', 'moules', 'crevette'], cepes: ['cepes'], noix: ['noix'], carbonara: ['carbonara'], truffe: ['truffe'], poivre: ['poivre'] };
const vignette = (k, v = 0) => { const c = POSES.noms.indexOf(SPR[k][0]) * POSES.var + v; return `<i class="vig" style="background-position:${c % POSES.cols / (POSES.cols - 1) * 100}% ${Math.floor(c / POSES.cols) / (POSES.lig - 1) * 100}%"></i>`; };

/* ---------- la boîte ---------- */
let boite = (memoire.lire('boite') || []).filter(x => x && x.q > 0 && x.ids?.every(P) && ['part', 'normale', 'maxi', 'trois'].includes(x.k)), mode = 'part', trio = [null, null, null], vise = 0;
const cle = (k, ids) => k + ':' + ids.join('+'), prix1 = x => x.k === 'trois' ? PRIX_TROIS_GOUTS : P(x.ids[0])[x.k], total = () => boite.reduce((s, x) => s + prix1(x) * x.q, 0), nb = () => boite.reduce((s, x) => s + x.q, 0), qte = (k, id) => boite.find(x => cle(x.k, x.ids) === cle(k, [id]))?.q || 0;
function mettre(k, ids, d) {
  const c = cle(k, ids); let x = boite.find(y => cle(y.k, y.ids) === c); if (!x) { if (d < 0) return; x = { k, ids, q: 0 }; boite.push(x); } x.q = Math.min(40, x.q + d); if (x.q < 1) boite = boite.filter(y => y !== x);
  memoire.ecrire('boite', boite); envoye = false; peindreBoite(); ids.forEach(majPlanche); peindreRefaire();
}
/* les parts se rangent huit par boîte ; chaque pizza entière ou maxi a la sienne */
function cartons() {
  const L = [], parts = boite.filter(x => x.k === 'part').flatMap(x => Array(x.q).fill(x.ids[0])); for (let i = 0; i < parts.length; i += 8) L.push(parts.slice(i, i + 8).map((id, j) => sec(id, j * 45, 45)).join(''));
  boite.filter(x => x.k !== 'part').forEach(x => { for (let i = 0; i < x.q; i++) L.push([x.k, x.k === 'trois' ? x.ids.map((id, j) => sec(id, j * 120, 120)).join('') : `<img src="${img(x.ids[0])}" alt="" width="520" height="520">`]); }); return L;
}
function peindreBoite() {
  const n = nb(), L = cartons(), t = euro(total()); $('[data-vide]').hidden = n > 0; $('[data-commande]').hidden = !n || envoye; $('[data-envoye]').hidden = !envoye || !n;
  $('[data-boites]').innerHTML = (L.length ? L : ['']).slice(0, 12).map((h, i) => { const [k, c] = Array.isArray(h) ? h : ['part', h]; return `<div class="carton ${k}${i === (Array.isArray(L[0]) ? 0 : Math.max(0, L.filter(z => !Array.isArray(z)).length - 1)) ? ' actif' : ''}"><div class="disque">${c}</div></div>`; }).join('') + (L.length > 12 ? `<b class="reste">+${L.length - 12}</b>` : '');
  $('[data-lignes]').innerHTML = boite.map((x, i) => `<li><div><b>${x.k === 'trois' ? T('m_trois') : P(x.ids[0]).nom}</b><span>${x.k === 'trois' ? x.ids.map(d => P(d).nom).join(', ') : tr(TX.prix_en[x.k])}</span></div>${pas(x.q, `data-l="${i}"`, x.k === 'trois' ? T('m_trois') : P(x.ids[0]).nom)}<strong>${euro(prix1(x) * x.q)}</strong></li>`).join('');
  $$('[data-total],[data-total2]').forEach(e => e.textContent = t); majBarre(); peindreTicket(); peindreRefaire();
}
const pas = (q, attr, nom) => `<div class="pas" ${attr}><button type="button" data-d="-1" aria-label="${T('retirer')} ${esc(nom)}">${$S('moins')}</button><output>${q}</output><button type="button" data-d="1" aria-label="${T('ajouter')} ${esc(nom)}">${$S('plus')}</button></div>`;
/* la barre du bas suit la boîte, ou la maxi trois goûts tant qu'elle est en cours */
let barreVue = false, trioVu = false; /* une boîte déjà remplie reste joignable : la maxi ne prend la barre qu'une fois complète */
const enTrio = () => mode === 'trois' && trio.some(Boolean) && !trioVu && (trio.every(Boolean) || !nb());
function majBarre() {
  const b = $('[data-ouvrir-panier]'), t = enTrio(), n = trio.filter(Boolean).length; b.hidden = t ? false : !nb(); b.classList.toggle('en-trio', t); if (document.documentElement.classList.toggle('avec-barre', !b.hidden) !== barreVue) { barreVue = !b.hidden; if (W > 1) mesurer(); }
  if (t) { $('[data-mini]').innerHTML = trio.map((id, i) => id ? sec(id, i * 120, 120) : '').join(''); $('[data-compte]').textContent = n + '/3'; $('[data-b-voir]').textContent = n === 3 ? T('ajouter') : trio.filter(Boolean).map(id => P(id).nom).join(', '); $('[data-total3]').textContent = euro(PRIX_TROIS_GOUTS); }
  else { const L = cartons(); $('[data-mini]').innerHTML = L.length ? (Array.isArray(L[0]) ? L[0][1] : L.filter(z => !Array.isArray(z)).at(-1)) : ''; $('[data-compte]').textContent = nb(); $('[data-b-voir]').textContent = T('b_voir'); $('[data-total3]').textContent = euro(total()); }
}
$('[data-lignes]').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = +b.closest('[data-l]').dataset.l, d = b.dataset.d, x = boite[i]; mettre(x.k, x.ids, +d); ($(`[data-l="${i}"] [data-d="${d}"]`) || $('[data-lignes] button'))?.focus({ preventScroll: true }); });

/* ---------- la carte, une couleur par pizza ---------- */
const F = { q: '', envie: 'toutes', evite: new Set(), avec: new Set(), sans: new Set() }, plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ENVIES = { toutes: () => true, rosse: p => p.ing.includes('tomate'), bianche: p => !p.ing.includes('tomate'), veg: vegetarienne, mer: p => p.ing.some(k => ['anchois', 'thon', 'crevettes', 'saumon', 'mer'].includes(k)) };
const GOUTS = ['champignons', 'saucisse', 'burrata', 'saumon', 'salami', 'pistache', 'crevettes', 'aubergine', 'gorgonzola', 'jambon', 'patate', 'poivrons', 'mortadelle', 'chevre', 'olives', 'thon', 'parme', 'pesto', 'bacon', 'cepes', 'truffe', 'artichauts', 'courgettes', 'roquette', 'oignon', 'scamorza', 'cerises', 'noix', 'ricotta', 'anchois', 'mer', 'wurstel', 'ail', 'basilic'];
const visibles = () => { const q = plat(F.q.trim()).split(/[\s,]+/).filter(Boolean); return CARTE.filter(p => { const t = plat([p.nom, ...LANGUES.map(l => nomsIng(p, l))].join(' ')); return ENVIES[F.envie](p) && !p.al.some(a => F.evite.has(a)) && [...F.avec].every(k => p.ing.includes(k)) && !p.ing.some(k => F.sans.has(k)) && q.every(m => t.includes(m) || (m.length > 3 && m.endsWith('s') && t.includes(m.slice(0, -1)))); }); };
function disque(p) {
  const q = qte('part', p.id) % 8, a = q * 45;   // les parts prises manquent, la suivante est déjà décollée
  if (mode === 'part' && p.part) return sec(p.id, a + 45, 315 - a) + sec(p.id, a, 45, `transform:translate(${4.5 * Math.sin((a + 22.5) * Math.PI / 180)}%,${-4.5 * Math.cos((a + 22.5) * Math.PI / 180)}%)`);
  return `<img src="${img(p.id)}" alt="" width="520" height="520" loading="lazy">${mode === 'maxi' ? '<svg viewBox="0 0 100 100"><path d="M50 4v92M4 50h92M17.500 17.500l65 65M82.500 17.500l-65 65"/></svg>' : ''}`;
}
function bas(p) {
  if (mode === 'trois') { const i = trio.map((x, j) => x === p.id ? j + 1 : 0).filter(Boolean); return `<b class="prix">${i.length ? T('gout') + ' ' + i.join(', ') : ''}</b><button class="plus txt" data-choix aria-label="${T('choisir')} ${p.nom}">${T('choisir')}</button>`; }
  const v = p[mode]; if (v == null) return `<span class="non">${T('pas_part')}</span>`; const q = qte(mode, p.id);
  return `<b class="prix">${euro(v)}</b>${q ? pas(q, 'data-tuile', p.nom) : `<button class="plus" data-d="1" aria-label="${T('ajouter')} ${p.nom}, ${euro(v)}">${$S('plus')}</button>`}`;
}
/* les ingrédients cherchés sont soulignés dans la description */
const ingHtml = p => { const t = p.ing.map(k => F.avec.has(k) ? `<mark>${tr(ING[k])}</mark>` : tr(ING[k])).join(', '); return t.replace(/^(<mark>)?(.)/, (_, m = '', c) => m + c.toUpperCase()); };
function peindrePlanches() {
  const V = visibles(); $('[data-planches]').className = 'planches m-' + mode;
  $('[data-planches]').innerHTML = V.map(p => `<li data-id="${p.id}" style="${teinte(p.id)}"${mode === 'part' && !p.part ? ' class="sans"' : ''}><button class="planche" data-voir aria-label="${p.nom}, ${T('allerg').toLowerCase()}"><span class="disque">${disque(p)}</span></button><div class="tx"><h3>${p.nom}</h3><p>${ingHtml(p)}</p></div><div class="bas">${bas(p)}</div></li>`).join('') || `<li class="rien"><p>${T('aucune')}</p><button class="btn" data-effacer>${T('effacer')}</button></li>`;
  const n = F.evite.size + (F.envie !== 'toutes') + !!F.q.trim(), b = $('[data-nf]'); b.hidden = !n; b.textContent = n; const dits = [...[...F.avec].map(k => T('avec') + ' ' + tr(ING[k])), ...[...F.sans].map(k => T('sans') + ' ' + tr(ING[k]))].join(', ');
  $('[data-indice]').innerHTML = V.length < 25 && V.length ? `<b>${V.length} / 25</b> ${dits} <button class="lien" data-effacer>${T('effacer')}</button>` : V.length ? T('i_' + mode) : '';
}
function majPlanche(id) { const l = $(`[data-planches] [data-id="${id}"]`); if (!l) return; const p = P(id), foyer = l.contains(document.activeElement) && document.activeElement.dataset.d; $('.planche .disque', l).innerHTML = disque(p); $('.bas', l).innerHTML = bas(p); if (foyer) ($(`.bas [data-d="${foyer}"]`, l) || $('.bas button', l))?.focus({ preventScroll: true }); }
function voler(l, id, k) {
  if (calme()) return; const a = $('.planche', l).getBoundingClientRect(), but = $('[data-mini]').getBoundingClientRect(); if (!but.width) return;
  const v = document.createElement('div'); v.className = 'vol'; v.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.width}px`; const q = (qte('part', id) - 1 + 8) % 8; v.innerHTML = k === 'part' ? sec(id, q * 45, 45) : `<img src="${img(id)}" alt="">`; document.body.append(v);
  const dx = but.left + but.width / 2 - a.left - a.width / 2, dy = but.top + but.height / 2 - a.top - a.width / 2, s = but.width / a.width;
  v.animate([{ transform: 'none' }, { transform: `translate(${dx * .45}px,${dy * .45 - 90}px) scale(${(1 + s) / 2}) rotate(80deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(${s * .8}) rotate(180deg)`, opacity: .5 }], { duration: 560, easing: 'cubic-bezier(.4,.1,.5,1)' }).finished.finally(() => { v.remove(); $('[data-ouvrir-panier]')?.animate([{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 260); });
}
$('[data-planches]').addEventListener('click', e => {
  if (e.target.closest('[data-effacer]')) return effacer(); const l = e.target.closest('[data-id]'); if (!l) return; const id = l.dataset.id;
  if (e.target.closest('[data-choix]')) return choisirTrio(id); if (e.target.closest('[data-voir]')) return mode === 'trois' ? choisirTrio(id) : voir(id);
  const b = e.target.closest('[data-d]'); if (b) { mettre(mode, [id], +b.dataset.d); if (+b.dataset.d > 0) voler(l, id, mode); }
});
$('[data-indice]').onclick = e => { if (e.target.closest('[data-effacer]')) effacer(); };
function effacer() { Object.assign(F, { q: '', envie: 'toutes', evite: new Set(), avec: new Set(), sans: new Set() }); $('[data-cherche]').value = ''; peindreOutils(); peindrePlanches(); }
const majEnvies = () => $$('[data-bandeau] button').forEach(b => { const k = b.dataset.g, s = F.avec.has(k) ? 'avec' : F.sans.has(k) ? 'sans' : ''; b.className = s; b.setAttribute('aria-pressed', !!s); b.setAttribute('aria-label', (s ? T(s) + ' ' : '') + tr(ING[k])); });
function peindreOutils() {
  $('[data-modes]').innerHTML = ['part', 'normale', 'maxi', 'trois'].map(k => `<button data-m="${k}" aria-pressed="${mode === k}">${T('m_' + k)}</button>`).join('');
  $('[data-envies]').innerHTML = Object.keys(ENVIES).map(k => `<button data-v="${k}" aria-pressed="${F.envie === k}">${T(k)}</button>`).join('');
  $('[data-evite]').innerHTML = [7, 8, 4, 2, 3, 14].map(n => `<button data-v="${n}" aria-pressed="${F.evite.has(n)}">${tr(ALLERGENES[n])}</button>`).join(''); $('[data-cherche]').placeholder = T('f_ph');
  const d = $('[data-bandeau]'), x = d.scrollLeft; d.innerHTML = GOUTS.map(k => `<button data-g="${k}">${vignette(k)}<span>${tr(ING[k])}</span></button>`).join(''); d.scrollLeft = x; majEnvies();
}
$('[data-bandeau]').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g; if (F.avec.has(k)) { F.avec.delete(k); F.sans.add(k); } else if (F.sans.has(k)) F.sans.delete(k); else F.avec.add(k); majEnvies(); peindrePlanches(); };
function changerMode(k) { mode = k; if (k !== 'trois' && k !== format) { format = k; majUne(); } $$('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === k)); $('[data-trio]').hidden = k !== 'trois'; if (k === 'trois') peindreTrio(); peindrePlanches(); majBarre(); }
$('[data-modes]').onclick = e => { const b = e.target.closest('[data-m]'); if (b) changerMode(b.dataset.m); };
new IntersectionObserver(([x]) => $('.outils').classList.toggle('colle', !x.isIntersecting && x.boundingClientRect.top < 200), { rootMargin: '-100px 0px 0px' }).observe($('.envie'));
$('[data-filtrer]').onclick = e => { const f = $('#filtres'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden && large.matches) $('[data-cherche]').focus(); };
$('[data-cherche]').oninput = e => { F.q = e.target.value; peindrePlanches(); };
$('#filtres').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; const v = b.dataset.v, ev = b.parentElement.matches('[data-evite]'); if (ev) F.evite.has(+v) ? F.evite.delete(+v) : F.evite.add(+v); else F.envie = v; $$('button', b.parentElement).forEach(x => x.setAttribute('aria-pressed', ev ? F.evite.has(+x.dataset.v) : x === b)); peindrePlanches(); });

/* ---------- maxi trois goûts ---------- */
function peindreTrio() {
  const plein = trio.every(Boolean); $('[data-trio]').innerHTML = `<div class="carton grand"><span class="disque">${trio.map((id, i) => id ? sec(id, i * 120, 120) : `<i class="trou${i === vise ? ' vise' : ''}" style="--a:${i * 120}deg"></i>`).join('')}</span></div><div class="t-choix">${trio.map((id, i) => `<button data-g="${i}" aria-pressed="${i === vise}"><span>${T('gout')} ${i + 1}</span><b>${id ? P(id).nom : '…'}</b></button>`).join('')}<div class="deux"><button class="btn plein" data-trio-ok ${plein ? '' : 'disabled'}>${T('ajouter')} <strong>${euro(PRIX_TROIS_GOUTS)}</strong></button><button class="lien" data-trio-h>${$S('des')}${T('hasard')}</button></div></div>`;
}
function choisirTrio(id) { trio[vise] = id; const v = trio.findIndex(x => !x); vise = v < 0 ? (vise + 1) % 3 : v; peindreTrio(); majBarre(); $$('[data-planches] [data-id]').forEach(l => { const f = l.contains(document.activeElement) && document.activeElement.matches('[data-choix]'); $('.bas', l).innerHTML = bas(P(l.dataset.id)); if (f) $('[data-choix]', l).focus({ preventScroll: true }); }); }
$('[data-trio]').addEventListener('click', e => {
  const g = e.target.closest('[data-g]'); if (g) { vise = +g.dataset.g; peindreTrio(); $(`[data-g="${vise}"]`).focus({ preventScroll: true }); return; }
  if (e.target.closest('[data-trio-h]')) { const V = visibles().length > 2 ? visibles() : CARTE, s = [...V].sort(() => Math.random() - .5); trio = s.slice(0, 3).map(p => p.id); vise = 0; peindreTrio(); peindrePlanches(); majBarre(); }
  if (e.target.closest('[data-trio-ok]')) ajouterTrio();
});
function ajouterTrio() { if (!trio.every(Boolean)) return; const ids = [...trio]; trio = [null, null, null]; vise = 0; mettre('trois', ids, 1); peindreTrio(); peindrePlanches(); ouvrirPanier(); }

new IntersectionObserver(([x]) => { trioVu = x.isIntersecting; majBarre(); }, { threshold: .5, rootMargin: '-120px 0px 0px' }).observe($('[data-trio]'));

/* ---------- fiches ---------- */
const fiche = $('[data-fiche]');
function voir(id) {
  const p = P(id); fiche.dataset.id = id; fiche.style.cssText = teinte(id); fiche.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><div class="planche grande"><span class="disque"><img src="${img(id)}" alt="" width="520" height="520"></span></div><div class="fi-tx"><h2 id="fi-nom">${p.nom}</h2><p class="ing">${nomsIng(p)}.</p>${COTE[id] ? `<p class="note">${tr(COTE[id])}</p>` : ''}<p class="doux">${T('allerg')}${LANGUE === 'fr' ? NB : ''}: ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.</p><ul class="formats">${['part', 'normale', 'maxi'].filter(k => p[k] != null).map(k => `<li><span>${tr(TX.prix_en[k])}</span><b>${euro(p[k])}</b>${pas(qte(k, id), `data-k="${k}"`, p.nom)}</li>`).join('')}</ul>${scene && !calme() ? `<button class="lien" data-3d>${$S('boite')}${T('voir3d')}</button>` : ''}</div>`; if (!fiche.open) { fiche.showModal(); fiche.scrollTop = 0; }
}
fiche.addEventListener('click', e => { if (e.target.closest('[data-3d]')) { const id = fiche.dataset.id; fiche.close(); montrer(id); scrollTo({ top: tn.offsetTop + (film ? H * 1.28 : 0), behavior: 'instant' }); return; } const b = e.target.closest('[data-d]'); if (b) { const k = b.closest('[data-k]').dataset.k, d = b.dataset.d; mettre(k, [fiche.dataset.id], +d); $(`[data-k="${k}"] output`, fiche).textContent = qte(k, fiche.dataset.id); } });
document.addEventListener('click', e => { const d = e.target.closest('dialog.fiche'); if (d && (e.target === d || e.target.closest('[data-x]'))) d.close(); });

/* ---------- la tournée : une pizza en 3D, de la carte au carton ---------- */
const tn = $('[data-tournee]'), ecran = $('[data-ecran]'), cv = $('[data-cv]'), geant = $('[data-geant]'), place = $('[data-place]'), infos = $('[data-infos]'), repli = $('[data-repli]'), couches = $('[data-couches]'), chaps = $$('[data-chap]'), theme = $('meta[name=theme-color]');
const N = CARTE.length, mod = i => ((i % N) + N) % N, bor = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), doux = x => x * x * (3 - 2 * x), entre = (x, a, b) => doux(bor((x - a) / (b - a))), mel = (a, b, k) => a + (b - a) * k, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hasardFixe = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
let scene = null, film = false; try { scene = creerScene(cv); } catch (e) { console.warn(e); }
let pos = 0, vit = 0, but = 0, ici = -1, W = 1, H = 1, hs = 1, HP = { cx: 0, cy: 0, r: 100 }, tour = 0, format = 'part', tm = 0, intro = 0, touche = performance.now(), vol3 = null, chute = 0, px = 0, py = 0, sx = 0, sy = 0, pas1 = 1;
const courante = () => CARTE[mod(Math.round(pos))], fmt = p => p[format] == null ? 'normale' : format;

/* couches d'une pizza, de la pâte au dernier ingrédient */
const nivCache = {}, PLACES = { petit: [[140, 1.17, .1], [41, 1.18, .15], [222, 1.17, .1], [-43, 1.16, .12], [205, 1.24, .25], [-24, 1.22, .25]], grand: [[168, 1.22, .2], [196, 1.24, .5], [156, 1.36, .1], [214, 1.2, .1], [184, 1.42, .7], [226, 1.38, .5], [8, 1.13, .3], [-22, 1.12, .1], [-42, 1.2, .4], [28, 1.16, .6], [30, 1.42, 1.1, 1.6], [173, 1.36, .1], [-34, 1.32, 1.3, 1.5], [234, 1.24, .3]] };
function niveaux(p) {
  if (nivCache[p.id]) return nivCache[p.id]; const L = [{ k: 'pate', base: '_pate' }], M = [], P0 = POSES.poses[p.id];
  p.ing.forEach(g => { if (g === 'tomate') L.push({ k: g, base: '_sauce' }); else if (g === 'fdl') L.push({ k: g, base: p.ing.includes('tomate') ? '_mozza' : '_creme' }); else if (g === 'safran') L.push({ k: g, base: '_safran' }); else L.push({ k: g }); const n = L.length - 1; if (SPR[g]) P0.forEach((q, i) => { if (SPR[g].includes(POSES.noms[q[0]])) M.push({ n, x: q[1], y: -q[2], s: q[3], l: -q[4], c: q[0] * POSES.var + q[5], h: hasardFixe(i + n * 31) }); }); });
  /* la ronde d'ingrédients autour de la pizza */
  const noms = [...new Set(M.map(m => m.c))], F = [], nom = c => POSES.noms[Math.floor(c / POSES.var)], fin = c => ['pistache', 'poivre', 'origan', 'rape', 'romarin'].includes(nom(c)), gros = noms.filter(c => !fin(c)), T = [...gros, ...gros, ...gros, ...noms.filter(fin)].slice(0, 15).sort((a, b) => hasardFixe(a) - hasardFixe(b));
  T.slice(0, 14).forEach((c, i) => { const m = M.find(m => m.c === c); F.push({ c, s: bor(m.s * 1.2, .06, .2), h: hasardFixe(i + 90) }); }); while (F.length < 14) F.push({ ...F[F.length % noms.length], h: hasardFixe(F.length + 7) });
  return nivCache[p.id] = { L, M, F };
}
const matieres = p => scene && ['_pate', ...niveaux(p).L.slice(1).map(l => l.base).filter(Boolean)].map(b => scene.matiere(b));

/* ---------- textes et prix de la pizza montrée ---------- */
const mesure = document.createElement('canvas').getContext('2d');
function ajuster(nom) {
  const m = parseFloat(getComputedStyle(ecran).getPropertyValue('--mx')) || 20, l = W - 2 * m, h = geant.clientHeight, mots = nom.split(' '), larg = t => { mesure.font = '100px Shrikhand, Georgia'; return mesure.measureText(t).width / 100 * 1.05; }; let best = [0, [nom]];
  const essai = L => { const t = Math.min(l / Math.max(...L.map(larg)), h / (L.length * .92 + .16)); if (t > best[0]) best = [t, L]; };
  essai([nom]); for (let i = 1; i < mots.length; i++) essai([mots.slice(0, i).join(' '), mots.slice(i).join(' ')]); if (mots.length > 3) essai([mots.slice(0, 2).join(' '), mots[2], mots.slice(3).join(' ')].filter(Boolean));
  geant.style.fontSize = best[0] + 'px'; geant.innerHTML = best[1].map(esc).join('<br>');
}
function majUne(annonce) {
  const p = courante(), k = fmt(p), t = TEINTES[p.id]; ajuster(p.nom); $('[data-u-ing]').textContent = nomsIng(p) + '.'; const n = $('[data-u-note]'), c = COTE[p.id]; n.hidden = !c; n.textContent = c ? tr(c) : '';
  $('[data-formats]').innerHTML = ['part', 'normale', 'maxi'].map(f => `<button data-fo="${f}" aria-pressed="${f === k}" ${p[f] == null ? 'disabled' : ''}><span>${tr(TX.prix_en[f])}</span><b>${p[f] == null ? '–' : euro(p[f])}</b></button>`).join('');
  $('[data-une-plus]').innerHTML = `<span>${T('aj_' + k)}</span><b>${euro(p[k])}</b>`; $('[data-prendre]').innerHTML = ['part', 'normale', 'maxi'].filter(f => p[f] != null).map(f => `<button data-pr="${f}" aria-label="${T('aj_' + f)}, ${euro(p[f])}"><span class="lg">${T('aj_' + f)}</span><span class="ct">${tr(TX.prix_en[f])}</span><b>${euro(p[f])}</b></button>`).join('');
  $('[data-ch0]').textContent = `${p.nom}, ${T('couche')}`; $('[data-ch0p]').textContent = `${T('allerg')}${LANGUE === 'fr' ? NB : ''}: ${p.al.map(a => tr(ALLERGENES[a])).join(', ')}.`; $('[data-ch3p]').textContent = T('f_boite_p');
  $('[data-ch2p]').textContent = p.part != null ? { fr: `Une maxi en fait huit : ${euro(p.part)} la part, ${euro(p.maxi)} la maxi.`, en: `A maxi makes eight: ${euro(p.part)} a slice, ${euro(p.maxi)} for them all.`, de: `Eine Maxi ergibt acht: ${euro(p.part)} pro Stück, ${euro(p.maxi)} für alle.`, pt: `Uma maxi dá oito: ${euro(p.part)} a fatia, ${euro(p.maxi)} a maxi.` }[LANGUE] : { fr: `La ${p.nom} se prend entière : ${euro(p.normale)}, ou ${euro(p.maxi)} la maxi.`, en: `${p.nom} comes whole: ${euro(p.normale)}, or ${euro(p.maxi)} for the maxi.`, de: `${p.nom} gibt es nur ganz: ${euro(p.normale)}, als Maxi ${euro(p.maxi)}.`, pt: `A ${p.nom} vende-se inteira: ${euro(p.normale)}, ou ${euro(p.maxi)} a maxi.` }[LANGUE];
  capBas = chaps[0].offsetTop + chaps[0].offsetHeight + 34; couches.innerHTML = niveaux(p).L.map(l => `<p>${l.k === 'pate' ? T('pate') : tr(ING[l.k])}</p>`).join(''); tn.classList.toggle('clair', !t[1]); tn.style.setProperty('--f', t[0]); tn.style.setProperty('--e', t[1] ? '#fff' : FONCE); tn.style.setProperty('--sur', t[1] ? t[0] : t[0]); theme.content = t[0];
  repli.src = img(p.id); $('[data-aide]').innerHTML = `<span>${T('geste')}</span>${$S('fleche')}`; $('[data-aide]').hidden = !film; if (annonce) $('[data-annonce]').textContent = `${p.nom}. ${nomsIng(p)}. ${euro(p[k])}`;
  if (scene) { matieres(p); [0, 1, -1].forEach(d => scene.matiere(CARTE[mod(ici + d)].id)); } sale = true;
}
let sale = true, G = false, bord = -1e3, boiteY = [250, 500];
const deuxCol = matchMedia('(min-width:900px),(min-width:640px) and (max-height:560px)');
function aller(i, tout) { but = i; touche = performance.now(); if (tout || !scene || calme()) { pos = but; vit = 0; if (mod(Math.round(pos)) !== ici) { ici = mod(Math.round(pos)); majUne(); } } reveil(); }
/* par le plus court chemin, sans faire défiler vingt pizzas */
function montrer(id) { const j = CARTE.findIndex(p => p.id === id); pos = but = j; vit = 0; ici = j; majUne(); reveil(); }

/* ---------- mesures ---------- */
function mesurer() {
  const r = ecran.getBoundingClientRect(), u = $('[data-une]').getBoundingClientRect(), q = place.getBoundingClientRect(); W = r.width; H = r.height; hs = u.height; G = deuxCol.matches; bord = G ? infos.getBoundingClientRect().right + 46 : -1e3; const eT = ecran.getBoundingClientRect().top, cp = $('[data-ch3p]').getBoundingClientRect(), pr = $('[data-prendre]').getBoundingClientRect(), dec3 = chaps[3].getBoundingClientRect().top - chaps[3].offsetTop; boiteY = [cp.bottom - dec3, pr.top - dec3]; const w = q.width, h = q.height; HP = { cx: q.left + w / 2, cy: q.top - u.top + h / 2, r: Math.min(w * .475, h * .60) }; pas1 = Math.max(W * .62 + HP.r, HP.r * 2.5); scene?.taille(W, H);
  repli.style.cssText = `left:${HP.cx - HP.r}px;top:${HP.cy - HP.r}px;width:${HP.r * 2}px;height:${HP.r * 2}px`; if (ici >= 0) ajuster(CARTE[ici].nom); sale = true; reveil();
}
/* cinq plans : l'accueil, les couches, le four, la coupe, le carton */
function plan(p) {
  const g = G, bas = hs - (g || !nb() ? 0 : 74), V = [
    [0, HP.cx, HP.cy, HP.r, .66],
    ...(g ? [[1, W * .68, hs * .82, Math.min(W * .17, hs * .27), 1.12], [1.55, W * .68, hs * .82, Math.min(W * .17, hs * .27), 1.12], [2.05, W * .66, hs * .56, Math.min(W * .27, hs * .44), .98], [2.5, W * .66, hs * .55, Math.min(W * .28, hs * .46), .92], [3, W * .67, hs * .54, Math.min(W * .22, hs * .35), .30], [3.4, W * .67, hs * .54, Math.min(W * .22, hs * .35), .24], [3.85, W * .67, hs * .60, Math.min(W * .19, hs * .30), .82], [9, W * .67, hs * .60, Math.min(W * .19, hs * .30), .80]]
      : [[1, W * .69, bas * .84, Math.min(W * .275, bas * .19), 1.10], [1.55, W * .69, bas * .84, Math.min(W * .275, bas * .19), 1.10], [2.05, W * .5, bas * .62, Math.min(W * .45, bas * .33), .98], [2.5, W * .5, bas * .61, Math.min(W * .47, bas * .35), .92], [3, W * .5, bas * .61, Math.min(W * .37, bas * .28), .30], [3.4, W * .5, bas * .61, Math.min(W * .37, bas * .28), .24], [3.85, W * .5, boiteY[0] + (boiteY[1] - boiteY[0]) * .56, Math.min(W * .29, (boiteY[1] - boiteY[0]) * .37), .82], [9, W * .5, boiteY[0] + (boiteY[1] - boiteY[0]) * .56, Math.min(W * .29, (boiteY[1] - boiteY[0]) * .37), .80]])];
  let i = 0; while (i < V.length - 2 && p > V[i + 1][0]) i++; const a = V[i], b = V[i + 1], k = doux(bor((p - a[0]) / (b[0] - a[0]))); return a.map((x, j) => mel(x, b[j], k)).slice(1);
}

/* ---------- une pizza, à un instant ---------- */
function dessinerUne(i, p, t, seule) {
  const piz = CARTE[mod(i)], m = scene.matiere(piz.id), N1 = niveaux(piz), dec = i - pos, [cx, cy, r, inc] = plan(p), hero = 1 - entre(p, .1, .7), eIntro = 1 - intro;
  const ecl = Math.max(entre(p, .4, 1) * (1 - entre(p, 1.55, 2.05)), eIntro), brut = Math.max(entre(p, .2, .42) * (1 - entre(p, 2.1, 2.45)), bor(eIntro * 4)), cru = Math.max(entre(p, .3, .9) * (1 - entre(p, 1.95, 2.45)), entre(eIntro, .1, .5)), coupe = entre(p, 2.72, 3.1) * (1 - entre(p, 3.42, 3.72)), zc = entre(p, 3.42, 3.85), feu = entre(p, 1.72, 2.08) * (1 - entre(p, 2.58, 2.95));
  const spin = tour + p * 1.15 + dec * 2.5 + eIntro * eIntro * 1.6 - (zc > 0 ? 0 : 0), fF = format === 'maxi' ? 1.05 : format === 'normale' ? .84 : .97, ech = mel(1, fF + chute * 0, hero), f0 = rgb(TEINTES[piz.id][0]).map(x => (x / 255) ** 2.2);
  scene.lumiere(sx * .25, -sy * .2, feu, f0); scene.vue(cx + dec * pas1, cy, r, inc - sy * .10 * hero, sx * .16 * hero + dec * .3);
  const zP = -chute * chute * -2.2, cts = Math.cos(spin), sts = Math.sin(spin), ombre = (1 - brut * ecl) * (1 - feu * .6) * (1 - zc);
  scene.ombre(.10, -.14, -.42, 1.02 * ech + .1, .85 * ombre * (1 - bor(chute))); if (ecl > .3) scene.ombre(.04, -.06, -.12, .98, .6 * ecl * (1 - eIntro));
  if (zc > 0) { const sp = -.24; scene.ombre(.08, -.12, mel(-3.2, -.03, zc), 1.28, .8 * zc); scene.carton(mel(-3.2, -.02, doux(zc)), mel(1.98, 0, entre(p, 3.88, 4.22)), 1, sp, 1); }
  /* la version crue, en couches */
  const NL = N1.L.length, Y = G ? hs * .60 : cy - capBas, zN = n => { const y = Math.min(Y * n / (NL - 1), n * hs * .15), s = Math.sin(1.12), c = Math.cos(1.12); return 7 * y / (7 * r * s + y * c); };
  if (brut > .002) {
    N1.L.forEach((l, n) => { if (!l.base) return; const e = entre(ecl * 1.25 - .25 * (1 - n / NL), 0, 1); scene.pizza(scene.matiere(l.base), { spin, z: n ? mel(.004 * n, zN(n), e) : 0, cru: n ? 0 : cru, e: ech, relief: n ? 1 : 1 - cru * .25 }); });
    const A = N1.M.map((q, j) => { const e = bor(ecl * 1.45 - .45 * q.h), k = eIntro ? e * e : doux(e), z = mel(.052 + .003 * q.n, zN(q.n) + (eIntro ? 2 + q.h : 0), k), x = (q.x * cts - q.y * sts) * ech, y = (q.x * sts + q.y * cts) * ech, o = eIntro ? quat(q.l + spin + k * (q.h - .5) * 8, q.h * 6.28, k * 2.6 * (q.h - .3)) : quat(q.l + spin, (q.h - .5) * 1.1, k * (.42 + .5 * hasardFixe(q.h * 91))); return [x, y, z, ...o, q.s * ech, q.c, eIntro > .02 ? bor(1.6 - e * 1.4) : 1, 0]; });
    scene.morceaux(A, ecl > .95 && !eIntro ? null : .035);
  }
  /* la version cuite, par-dessus */
  if (brut < .998) {
    if (brut > .002) scene.profondeur(); const pris = hero > .5 && format === 'part' && piz.part != null ? qte('part', piz.id) % 8 : 0, leve = hero * (format === 'part' && piz.part != null ? 1 : 0) * (1 - Math.min(1, Math.abs(dec) * 2)), Kv = vol3 && vol3.id === piz.id ? vol3 : null, bat = Math.sin(t * 1.7) * .012;
    const parts = coupe < .002 && leve < .01 && !Kv ? null : k => { if (k < pris && hero > .5) return null; const a = (k + .5) * Math.PI / 4 - Math.PI / 2, x = Math.cos(a), y = -Math.sin(a), un = k === pris ? leve : 0, d = coupe * .17 + un * .135; return [(x * cts - y * sts) * d, (x * sts + y * cts) * d, un * (.13 + bat) + coupe * .02 * (k % 2), 1]; };
    scene.pizza(m, { spin, alpha: 1 - brut, parts, z: zP + mel(0, .05, zc), e: ech * (1 - .03 * zc) });
  }
  if (zc > 0) scene.carton(mel(-3.2, -.02, doux(zc)), mel(1.98, 0, entre(p, 3.88, 4.22)), 1, -.24, 2);
  /* la ronde d'ingrédients */
  const al = hero * (1 - bor(Math.abs(dec) * 1.6)) * bor(intro * 2 - 1); if (al > .02) {
    const S1 = PLACES[G ? 'grand' : 'petit'].map(([deg, d, z0, gros], j) => { const q = N1.F[j], a = deg * Math.PI / 180 + Math.sin(t * .21 + j) * .05, z = z0 + Math.sin(t * .8 + q.h * 9) * .06, o = quat(q.h * 6 + t * .16, q.h * 9, .5 + Math.sin(t * .5 + q.h * 7) * .5); return [Math.max(Math.cos(a) * d, (bord - cx) / r) + sx * z * .3, Math.sin(a) * d - sy * z * .2, z, ...o, q.s * (gros || 1), q.c, al, gros ? 1.6 : .2]; }); scene.morceaux(S1, null);
  }
  if (feu > .01) scene.braises(t);
  /* étiquettes des couches */
  if (seule) { const vis = entre(ecl, .75, 1) * (1 - bor(eIntro * 9)); couches.style.opacity = vis; if (vis > 0) [...couches.children].forEach((e, n) => { const b = scene.ecran(-1.02, 0, zN(n)); e.style.transform = `translate(${b[0] - 12}px,${b[1]}px) translate(-100%,-50%)`; e.style.maxWidth = Math.max(116, b[0] - 20) + 'px'; }); }
  return feu;
}
function dessinerVol(t) {
  if (!vol3) return; const u = bor((t - vol3.t) / .72); if (u >= 1) { vol3 = null; $('[data-ouvrir-panier]').animate?.([{ scale: 1 }, { scale: 1.05 }, { scale: 1 }], 240); return; }
  const [cx, cy, r, inc] = plan(vol3.p), k = u * u * (1.6 - .6 * u), b = $('[data-mini]').getBoundingClientRect(), bx = b.width ? b.left + b.width / 2 : W / 2, by = b.width ? b.top + b.height / 2 - ecran.getBoundingClientRect().top : hs - 40; scene.profondeur();
  scene.vue(mel(cx, bx, k), mel(cy, by, k) - Math.sin(u * Math.PI) * hs * .10, mel(r, 26, k), inc); const a = (vol3.K + .5) * Math.PI / 4 - Math.PI / 2, s = vol3.s + u * 2.4, d = .135 * (1 - k); scene.pizza(scene.matiere(vol3.id), { spin: s, z: .13, parts: q => { if (vol3.k !== 'part') return [0, 0, 0, 1]; if (q !== vol3.K) return null; const x = Math.cos(a), y = -Math.sin(a), g = mel(d, -.55, k); return [(x * Math.cos(s) - y * Math.sin(s)) * g, (x * Math.sin(s) + y * Math.cos(s)) * g, .05, 1]; } });
}

/* ---------- la boucle ---------- */
let roule = 0, capBas = 230; const progres = () => film ? bor((scrollY - tn.offsetTop) / H, 0, 9) : 0;
function reveil() { if (!roule && scene && !scene.perdue && !document.hidden) roule = requestAnimationFrame(image); }
function image(ms) {
  roule = 0; const t = ms / 1000, dt = Math.min(.05, Math.max(.001, t - tm)); tm = t; if (tn.getBoundingClientRect().bottom < 0) return; const p = progres();
  if (!doigt) { const F = 130 * (but - pos) - 21 * vit; vit += F * dt; pos += vit * dt; if (Math.abs(but - pos) < .0008 && Math.abs(vit) < .004) { pos = but; vit = 0; } }
  const n = mod(Math.round(pos)); if (n !== ici) { ici = n; majUne(); }
  const f = pos - Math.round(pos), actif = ms - touche < 45000; tour += dt * .13 * (actif ? 1 : 0) * (1 - entre(p, 2.6, 3)); sx += (px - sx) * Math.min(1, dt * 5); sy += (py - sy) * Math.min(1, dt * 5); chute = Math.max(0, chute - dt * 2.6);
  const m = scene.matiere(CARTE[ici].id), pret = m.ok && scene.ing && matieres(CARTE[ici]).every(x => x.ok); if (pret && intro < 1) { if (!tn.classList.contains('en-3d')) { tn.classList.add('en-3d'); if (calme() || p > .1) intro = 1; } intro = Math.min(1, intro + dt / 1.35); }
  const a = CARTE[mod(Math.floor(pos))].id, b = CARTE[mod(Math.floor(pos) + 1)].id, k = entre(pos - Math.floor(pos), .25, .75), ca = rgb(TEINTES[a][0]), cb = rgb(TEINTES[b][0]), fond = ca.map((x, i) => mel(x, cb[i], k)); let feu = 0;
  if (m.ok || tn.classList.contains('en-3d')) {
    scene.debut(); const autre = Math.abs(f) > .001 ? Math.round(pos) + Math.sign(f) : null; if (autre !== null && Math.abs(autre - pos) < .97 && scene.matiere(CARTE[mod(autre)].id).ok) { dessinerUne(autre, p, t, false); scene.profondeur(); }
    if (pret || intro >= 1) feu = dessinerUne(Math.round(pos), p, t, true); dessinerVol(t);
  }
  ecran.style.backgroundColor = `rgb(${fond.map((x, i) => Math.round(mel(x, [22, 8, 5][i], feu)))})`; ecran.style.setProperty('--feu', feu.toFixed(3)); tn.classList.toggle('au-four', feu > .5);
  geant.style.transform = `translate3d(${-f * W * .55}px,${-p * H * .9}px,0)`; geant.style.opacity = bor(1 - Math.abs(f) * 2.3) * (1 - entre(p, .25, .6)); infos.style.opacity = bor(1.15 - Math.abs(f) * 1.7);
  chaps.forEach((c, i) => { const [a0, a1, b0, b1] = [[.72, .95, 1.56, 1.74], [1.95, 2.12, 2.5, 2.66], [2.85, 3.02, 3.4, 3.56], [3.75, 3.95, 9, 10]][i], o = film ? bor((p - a0) / (a1 - a0)) * (1 - bor((p - b0) / (b1 - b0))) : 0; c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(1 - bor((p - a0) / (a1 - a0))) * 26}px)`; });
  $('[data-passer]').classList.toggle('vu', p > .55 && p < 4.1);
  const bouge = doigt || vit || pos !== but || intro < 1 || vol3 || chute || (actif && !calme()) || Math.abs(px - sx) > .002 || Math.abs(p - image.p) > .0002 || scene.sale || sale; image.p = p; scene.sale = sale = false; if (bouge || !pret) reveil();
}
/* ---------- gestes ---------- */
let doigt = null; const noter = () => { touche = performance.now(); reveil(); };
tn.addEventListener('pointerdown', e => { if (e.target.closest('button,a') || e.button) return; doigt = { x: e.clientX, y: e.clientY, p: pos, vx: 0, lx: e.clientX, lt: e.timeStamp, pris: false, id: e.pointerId }; });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse' && scene && !doigt) { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (scrollY < tn.offsetTop + tn.offsetHeight) noter(); } if (!doigt || e.pointerId !== doigt.id) return;
  const d = e.clientX - doigt.x; if (!doigt.pris) { if (Math.abs(d) < 8) return; doigt.pris = true; tn.classList.add('tire'); try { tn.setPointerCapture(e.pointerId); } catch { } } const dt = Math.max(1, e.timeStamp - doigt.lt); doigt.vx = .6 * doigt.vx + .4 * (e.clientX - doigt.lx) / dt; doigt.lx = e.clientX; doigt.lt = e.timeStamp; if (scene) pos = doigt.p - d / (pas1 * .82); noter();
});
const lacher = e => { if (!doigt || e.pointerId !== doigt.id) return; const g = doigt; doigt = null; tn.classList.remove('tire'); if (!g.pris) { but = Math.round(but); return reveil(); } const d = e.clientX - g.x, o = Math.round(g.p); if (!scene) return aller(o - (Math.abs(d) > 40 ? Math.sign(d) : 0)); but = Math.abs(g.vx) > .25 ? o - Math.sign(g.vx) : bor(Math.round(pos), o - 2, o + 2); vit = bor(-g.vx * 1000 / pas1, -6, 6); aller(but); };
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
$$('[data-tour]').forEach(b => b.onclick = () => { aller(Math.round(but) + +b.dataset.tour); setTimeout(() => { const p = courante(); $('[data-annonce]').textContent = `${p.nom}. ${nomsIng(p)}. ${euro(p[fmt(p)])}`; }, 700); });
document.addEventListener('keydown', e => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest?.('input,select,textarea,dialog,[data-bandeau],ul') && !document.querySelector('dialog[open]') && scrollY < tn.offsetTop + tn.offsetHeight - 200) { e.preventDefault(); aller(Math.round(but) + (e.key === 'ArrowRight' ? 1 : -1)); } });
if (!calme() && matchMedia('(pointer:coarse)').matches) addEventListener('deviceorientation', e => { if (e.gamma == null) return; px = bor(e.gamma / 28, -1, 1); py = bor((e.beta - 42) / 32, -1, 1); if (Math.abs(px - sx) + Math.abs(py - sy) > .05) reveil(); });
$('[data-formats]').onclick = e => { const b = e.target.closest('[data-fo]'); if (!b) return; format = b.dataset.fo; if (mode !== 'trois' && mode !== format) changerMode(format); majUne(); $(`[data-fo="${format}"]`)?.focus({ preventScroll: true }); noter(); };
function prendre(k) {
  const p = courante(), K = qte('part', p.id) % 8; mettre(k, [p.id], 1); majUne(); $('[data-annonce]').textContent = `${p.nom} ${T('ajoutee')}`;
  if (scene && intro >= 1 && !calme()) { vol3 = { id: p.id, k, K, t: performance.now() / 1000, s: tour + progres() * 1.15, p: progres() }; if (k !== 'part') chute = 1; noter(); }
}
$('[data-une-plus]').onclick = () => { prendre(fmt(courante())); $('[data-une-plus]').focus({ preventScroll: true }); };
$('[data-prendre]').onclick = e => { const b = e.target.closest('[data-pr]'); if (b) { prendre(b.dataset.pr); $(`[data-pr="${b.dataset.pr}"]`).focus({ preventScroll: true }); } };
/* sans 3D ou en mouvement réduit : l'accueil seul, sans le défilé */
const sans3d = () => { scene = null; tn.classList.remove('en-3d'); tn.classList.add('sans-3d'); film = false; tn.classList.remove('film'); };
if (scene) { film = !calme(); tn.classList.toggle('film', film); scene.surPerte = sans3d; $('[data-aide]').hidden = !film; scene.divers().then(reveil).catch(sans3d); scene.matiere(CARTE[0].id).p.catch(sans3d); } else sans3d();
addEventListener('scroll', reveil, { passive: true }); document.addEventListener('visibilitychange', () => { tm = performance.now() / 1000; reveil(); });
let lw = 0, lh = 0; const remesurer = () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 130 && W > 1) { return; } lw = innerWidth; lh = innerHeight; mesurer(); }; new ResizeObserver(mesurer).observe(place); addEventListener('resize', remesurer);
document.fonts?.load('100px Shrikhand').then(() => { if (ici >= 0) ajuster(CARTE[ici].nom); }).catch(() => { });

/* ---------- on est combien ? la boîte se compose toute seule ---------- */
/* une maxi fait huit parts ; les végétariens ont d'abord leur compte, le reste varie au maximum */
const C = Object.assign({ n: 4, v: 0, f: 3, s: 'm', g: 1 }), melange = (L, g) => L.map((x, i) => [hasardFixe(g * 53 + i * 7.3 + x.n), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
function composer() {
  const parts = C.n * C.f, M = C.s === 'm' ? Math.floor(parts / 8) : 0, r = parts - M * 8, dispo = CARTE.filter(p => p.part != null), veg = melange(dispo.filter(vegetarienne), C.g), autres = melange(C.v ? dispo.filter(p => !vegetarienne(p)) : dispo, C.g + 9), L = []; let du = C.v * C.f, iv = 0, ia = 0;
  const goute = poids => { if (du > .01 || C.v >= C.n) { du -= poids; return veg[iv++ % veg.length].id; } return autres[ia++ % autres.length].id; };
  for (let i = 0; i < M; i++) L.push({ k: 'trois', ids: [goute(8 / 3), goute(8 / 3), goute(8 / 3)], q: 1 });
  for (let i = 0; i < r; i++) { const id = goute(1), x = L.find(y => y.k === 'part' && y.ids[0] === id); x ? x.q++ : L.push({ k: 'part', ids: [id], q: 1 }); }
  return { L, parts, M, r, prix: L.reduce((s, x) => s + prix1(x) * x.q, 0) };
}
const pasN = (n, v) => `<div class="pas gros" data-n="${n}"><button type="button" data-d="-1" aria-label="−1">${$S('moins')}</button><output>${v}</output><button type="button" data-d="1" aria-label="+1">${$S('plus')}</button></div>`;
function peindreTablee() {
  C.v = Math.min(C.v, C.n); const b = (k, L) => `<div class="modes" role="group" data-k="${k}">${L.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(C[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  $('[data-ta-form]').innerHTML = `<div class="q"><span>${T('t_pers')}</span>${pasN('n', C.n)}</div><div class="q"><span>${T('t_veg')}</span>${pasN('v', C.v)}</div><div class="q large"><span>${T('c_faim')}</span>${b('f', [[2, T('c_1')], [3, T('c_2')], [4, T('c_3')]])}</div><div class="q large"><span>${T('t_style')}</span>${b('s', [['m', T('s_m')], ['p', T('s_p')]])}</div>`;
  const R = composer(), par = R.prix / C.n, B = [], pp = R.L.filter(x => x.k === 'part').flatMap(x => Array(x.q).fill(x.ids[0])); R.L.filter(x => x.k === 'trois').forEach(x => B.push(x.ids.map((id, j) => sec(id, j * 120, 120)).join(''))); for (let i = 0; i < pp.length; i += 8) B.push(pp.slice(i, i + 8).map((id, j) => sec(id, j * 45, 45)).join(''));
  const goûts = [...new Set(R.L.flatMap(x => x.ids))];
  $('[data-ta-res]').innerHTML = `<div class="ta-boites n${Math.min(B.length, 4)}">${B.slice(0, 6).map((h, i) => `<div class="carton" style="--i:${i}"><div class="disque">${h}</div></div>`).join('')}${B.length > 6 ? `<b class="reste">+${B.length - 6}</b>` : ''}</div><ul class="ta-gouts">${goûts.map(id => `<li style="${teinte(id)}">${P(id).nom}</li>`).join('')}</ul><p class="ta-prix"><strong>${euro(Math.round(R.prix * 100) / 100)}</strong> <span>${{ fr: `pour ${R.parts} parts, soit ${euro(Math.round(par * 10) / 10)} par personne`, en: `for ${R.parts} slices, about ${euro(Math.round(par * 10) / 10)} each`, de: `für ${R.parts} Stücke, rund ${euro(Math.round(par * 10) / 10)} pro Person`, pt: `por ${R.parts} fatias, cerca de ${euro(Math.round(par * 10) / 10)} por pessoa` }[LANGUE]}</span></p><p class="deux"><button class="btn plein" data-ta-ok>${T('b_mettre')}</button><button class="btn" data-ta-autre>${$S('des')}${T('b_autre')}</button></p>`; C.R = R;
}
$('#combien').addEventListener('click', e => {
  const d = e.target.closest('[data-d]'), v = e.target.closest('[data-v]'); if (d) { const k = d.parentElement.dataset.n; C[k] = bor(C[k] + +d.dataset.d, k === 'n' ? 1 : 0, k === 'n' ? 40 : C.n); peindreTablee(); $(`[data-ta-form] [data-n=${k}] [data-d="${d.dataset.d}"]`).focus({ preventScroll: true }); }
  if (v) { const k = v.parentElement.dataset.k; C[k] = k === 'f' ? +v.dataset.v : v.dataset.v; peindreTablee(); $(`[data-ta-form] [data-k=${k}] [data-v="${v.dataset.v}"]`).focus({ preventScroll: true }); }
  if (e.target.closest('[data-ta-autre]')) { C.g++; peindreTablee(); $('[data-ta-autre]').focus({ preventScroll: true }); } if (e.target.closest('[data-ta-ok]')) { C.R.L.forEach(x => mettre(x.k, x.ids, x.q)); ouvrirPanier(); }
});

/* ---------- la table, vue d'en haut ---------- */
function peindrePlan() {
  const n = R.p, h = R.h ?? 1200, nuit = entre(h, 1020, 1200), nom = resa.elements.nom?.value.trim() || '', cote = Math.ceil(n / 2), rond = n <= 2, L = rond ? 330 : Math.max(330, cote * 150 + 60), l = 250, vw = Math.max(900, L + 260), X = 450, Y = 330, k = 900 / vw, ch = [], as = [];
  const place1 = (x, y, r) => { ch.push(`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-52" y="-46" width="104" height="92" rx="26" fill="#C4202C"/><rect x="-52" y="-46" width="104" height="24" rx="12" fill="#8E1420"/></g>`); };
  const ass = (x, y, i) => as.push(`<g transform="translate(${x} ${y})"><circle r="44" fill="#000" opacity=".16" cy="5"/><circle r="43" fill="#fff"/><circle r="31" fill="#EFF1EF"/><g transform="rotate(${i * 67 + 20}) translate(-41 -34) scale(.158)"><svg width="520" height="520" viewBox="0 0 520 520"><image href="${img(CARTE[(i * 7 + 5) % 24].id)}" width="520" height="520" clip-path="url(#part8)"/></svg></g></g>`);
  if (rond) { [[0, -205, 0], [0, 205, 180]].slice(0, n).forEach(([x, y, r]) => place1(X + x, Y + y, r)); [[0, -114], [0, 114]].slice(0, n).forEach(([x, y], i) => ass(X + x, Y + y, i)); }
  else for (let i = 0; i < n; i++) { const haut = i % 2 === 0, m = haut ? cote : n - cote, j = Math.floor(i / 2), x = X + (j - (m - 1) / 2) * 150; place1(x, Y + (haut ? -178 : 178), haut ? 0 : 180); ass(x, Y + (haut ? -76 : 76), i); }
  const pz = rond ? `<circle cx="${X}" cy="${Y + 5}" r="64" opacity=".2"/><image href="${img('diavola')}" x="${X - 64}" y="${Y - 64}" width="128" height="128"/>` : Array.from({ length: Math.max(1, Math.round(n / 5)) }, (_, i, A) => `<image href="${img(['margherita', 'mortadella', 'diavola'][i % 3])}" x="${X - 62 + (i - (Math.max(1, Math.round(n / 5)) - 1) / 2) * 300}" y="${Y - 62}" width="124" height="124"/>`).join('');
  $('[data-plan]').innerHTML = `<svg viewBox="0 0 900 660" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="part8"><path d="M260 260V8A252 252 0 0 1 438 82Z"/></clipPath><radialGradient id="penombre" cx="50%" cy="50%" r="62%"><stop offset="0" stop-color="#FFB547" stop-opacity=".10"/><stop offset=".42" stop-color="#7A3A10" stop-opacity=".12"/><stop offset=".72" stop-color="#0B1526" stop-opacity=".62"/><stop offset="1" stop-color="#0B1526" stop-opacity=".88"/></radialGradient><pattern id="sol" width="120" height="120" patternUnits="userSpaceOnUse"><path fill="#2E7D4C" d="M0 0h120v120H0z"/><path fill="#277143" d="M0 0h60v60H0zM60 60h60v60H60z"/></pattern></defs><rect width="900" height="660" fill="url(#sol)"/><g transform="translate(450 330) scale(${k}) translate(-450 -330)">${ch.join('')}${rond ? `<circle cx="${X}" cy="${Y + 8}" r="172" opacity=".25"/><circle cx="${X}" cy="${Y}" r="170" fill="#E3B679"/><circle cx="${X}" cy="${Y}" r="160" fill="#EBC48C"/>` : `<rect x="${X - L / 2}" y="${Y - l / 2 + 8}" width="${L}" height="${l}" rx="22" opacity=".25"/><rect x="${X - L / 2}" y="${Y - l / 2}" width="${L}" height="${l}" rx="22" fill="#E3B679"/><rect x="${X - L / 2 + 9}" y="${Y - l / 2 + 9}" width="${L - 18}" height="${l - 18}" rx="15" fill="#EBC48C"/>`}${pz}${as.join('')}</g><rect width="900" height="660" fill="url(#penombre)" opacity="${nuit.toFixed(2)}"/></svg>${nom ? `<p class="chevalet"><span>${esc(nom)}</span></p>` : ''}`;
}

/* ---------- la façade à toute heure : le jour et la nuit suivent le vrai soleil de Luxembourg ---------- */
const hc = $('[data-h-curseur]'), HS = { j: null, m: null };
function hauteurSoleil(d, min) { const n = Date.UTC(d.a, d.m - 1, d.j) / 864e5 - 10957, ete = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Luxembourg', timeZoneName: 'shortOffset' }).format(new Date(Date.UTC(d.a, d.m - 1, d.j, 12))).includes('+2') ? 2 : 1, g = (357.5 + .9856 * n) * Math.PI / 180, l = (280.5 + .9856 * n + 1.9 * Math.sin(g)) * Math.PI / 180, dec = Math.asin(.3978 * Math.sin(l)), eq = 4 * (-1.9 * Math.sin(g) + 2.47 * Math.sin(2 * l)), a = ((min - ete * 60 + 6.13 * 4 + eq) / 4 - 180) * Math.PI / 180, f = 49.61 * Math.PI / 180; return Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(a)) * 180 / Math.PI; }
function peindreHeure(jours) {
  const now = horloge(), j = HS.j ?? now.js, m = HS.m ?? now.min, d = jourPlus(now, (j - now.js + 7) % 7), e = etat({ js: j, min: m }), p = phraseEtat(e), s = hauteurSoleil(d, m), nuit = 1 - entre(s, -7, 4), sec1 = $('[data-sec-heures]');
  if (jours !== false) { $('[data-h-jours]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(x => `<button data-hj="${x}" aria-pressed="${x === j}">${nomJour(x).slice(0, LANGUE === 'de' ? 2 : 3)}<span class="sr">${nomJour(x).slice(LANGUE === 'de' ? 2 : 3)}</span></button>`).join(''); const pl = [...HORAIRES[(j + 6) % 7].filter(x => x[1] > 1440).map(x => [0, x[1] - 1440]), ...HORAIRES[j].map(([a, b]) => [a, Math.min(b, 1440)])]; $('[data-plages]').innerHTML = pl.map(([a, b]) => `<i style="left:${a / 14.4}%;width:${(b - a) / 14.4}%"></i>`).join(''); $('[data-graduation]').innerHTML = [0, 6, 12, 18, 24].map(h => `<span>${LANGUE === 'en' ? ['12am', '6am', 'noon', '6pm', '12am'][h / 6] : LANGUE === 'fr' ? h % 24 + NB + 'h' : LANGUE === 'pt' ? h % 24 + 'h' : h % 24}</span>`).join(''); }
  hc.value = m; hc.setAttribute('aria-label', T('l_heure')); const jn = nomJour(j); $('[data-h-jour]').textContent = jn[0].toUpperCase() + jn.slice(1); $('[data-h-heure]').textContent = heure(m); hc.setAttribute('aria-valuetext', `${jn} ${heure(m)}, ${p.titre}`); $('[data-h-etat]').textContent = p.titre + (e.ouvert ? ' ' : ', ') + p.suite; sec1.classList.toggle('ferme', !e.ouvert); $('[data-nuit]').style.opacity = nuit.toFixed(3); sec1.style.setProperty('--ciel', `rgb(${[168, 212, 240].map((x, i) => Math.round(mel(x, [16, 24, 48][i], nuit)))})`); sec1.classList.toggle('nuit', nuit > .5); $('[data-ambre]').style.opacity = (.55 * entre(s, -7, 1) * (1 - entre(s, 3, 14))).toFixed(3); $('[data-h-maintenant]').hidden = HS.m == null && HS.j == null;
}
hc.oninput = () => { HS.m = +hc.value; HS.j ??= horloge().js; peindreHeure(false); }; $('[data-h-jours]').onclick = e => { const b = e.target.closest('[data-hj]'); if (!b) return; HS.j = +b.dataset.hj; HS.m ??= horloge().min; peindreHeure(); $(`[data-hj="${HS.j}"]`).focus({ preventScroll: true }); }; $('[data-h-maintenant]').onclick = () => { HS.j = HS.m = null; peindreHeure(); hc.focus({ preventScroll: true }); };

/* ---------- menu du téléphone ---------- */
const menu = $('[data-menu]'); $('[data-ouvrir-menu]').onclick = () => menu.showModal(); menu.addEventListener('click', e => { if (e.target === menu || e.target.closest('[data-x],nav a')) menu.close(); });


/* ---------- jours et heures ---------- */
/* après minuit, on est encore sur le service de la veille */
const service = () => { const h = horloge(), v = etat(h).veille; return { t: v ? jourPlus(h, -1) : h, min: v ? h.min + 1440 : h.min }; };
const jourN = n => jourPlus(service().t, n), creneaux = (n, pas, avant, delai) => { const s = service(); return HORAIRES[jourN(n).js].flatMap(([d, f]) => { const L = []; for (let m = d; m <= f - avant; m += pas) if (n || m >= s.min + delai) L.push(m); return L; }); };
const nomDate = (n, l = LANGUE) => { const j = jourN(n), c = n - (etat().veille ? 1 : 0); if (c < 2) return T(c < 0 ? 'nuit' : c ? 'demain' : 'auj'); const s = new Intl.DateTimeFormat(LOCALE[l], { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))); return l === 'fr' ? s.replace(/ 1 /, ' 1er ') : s; };
const dateFr = n => { const j = jourN(n); return new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(j.a, j.m - 1, j.j))).replace(/ 1 /, ' 1er '); };
/* dans le message, une heure après minuit ne doit laisser aucun doute sur la date */
const quandFr = (n, m) => { const h = heureL(m, 'fr'); if (m < 1440) return `${n ? dateFr(n) : 'aujourd’hui'} à ${h}`; return n ? `dans la nuit du ${dateFr(n)} au ${dateFr(n + 1)}, à ${h}` : `cette nuit à ${h}`; };
const heureL = (m, l = LANGUE) => heure(m, l) + (m >= 1440 + 60 && l !== 'en' ? ' ' + { fr: 'du matin', de: 'morgens', pt: 'da manhã' }[l] : '');
const cmd = $('[data-commande]'), S = { service: 'emporter', paie: 'comptoir' }; let envoye = false;
function peindreQuand() {
  const j = $('[data-jour]'), h = $('[data-heure]'), jv = j.value, hv = h.value, e = etat(), vite = e.ouvert && e.reste >= REGLAGES.preparation, J = [0, 1, 2, 3, 4, 5, 6].filter(n => creneaux(n, 15, 15, REGLAGES.preparation).length || (!n && vite));
  j.innerHTML = J.map(n => `<option value="${n}">${nomDate(n)}</option>`).join(''); if (J.includes(+jv) && jv) j.value = jv; const n = +j.value, L = creneaux(n, 15, 15, REGLAGES.preparation);
  h.innerHTML = (n === 0 && vite ? `<option value="asap">${T('asap')}</option>` : '') + L.map(m => `<option value="${m}">${heureL(m)}</option>`).join(''); if ([...h.options].some(o => o.value === hv)) h.value = hv;
}
function peindreChoix() {
  const R = (nom, L, v) => L.map(k => `<label><input type="radio" name="${nom}" value="${k}" ${v === k ? 'checked' : ''}><span>${T(k)}</span></label>`).join('');
  $('[data-service]').innerHTML = R('service', ['emporter', 'place', ...(REGLAGES.livraison ? ['livraison'] : [])], S.service); $('[data-paie]').innerHTML = R('paie', ['comptoir', 'lien'], S.paie) + `<p class="mini" ${S.paie === 'lien' ? '' : 'hidden'}>${T('p_lien')}</p>`; $('[data-bloc-paie]').hidden = !REGLAGES.paiementLien; $('[data-champ-adresse]').hidden = S.service !== 'livraison';
}
/* le message part toujours en français : c'est la cuisine qui le lit */
function message() {
  const f = cmd.elements, FR = { part: q => q > 1 ? 'parts' : 'part', normale: q => q > 1 ? 'entières' : 'entière', maxi: q => q > 1 ? 'maxis' : 'maxi' }, h = f.heure.value, n = +f.jour.value || 0;
  return ['Bonjour Al Taglio, une commande :', ...boite.map(x => x.k === 'trois' ? `${x.q} x maxi 3 goûts : ${x.ids.map(d => P(d).nom).join(' / ')}` : `${x.q} ${FR[x.k](x.q)} ${P(x.ids[0]).nom}`), `Total carte : ${euro(total(), 'fr').replace(NB, ' ')}`, '', `${{ emporter: 'À emporter', place: 'Sur place', livraison: 'En livraison' }[S.service]}, ${h === 'asap' || !h ? 'dès que possible' : quandFr(n, +h)}`, S.service === 'livraison' ? 'Adresse : ' + f.adresse.value.trim() : null, REGLAGES.paiementLien ? 'Paiement : ' + (S.paie === 'lien' ? 'par lien, merci de me l’envoyer' : S.service === 'livraison' ? 'à la livraison' : 'au comptoir') : null, f.note.value.trim() ? 'Note : ' + f.note.value.trim() : null, 'Nom : ' + (f.nom.value.trim() || '…'), LANGUE !== 'fr' ? 'Langue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : null].filter(x => x !== null).join('\n').replaceAll(NB, ' ');
}
const peindreTicket = () => { $('[data-ticket]').textContent = message(); $('[data-copier-ticket]').textContent = T('b_cticket'); };
cmd.addEventListener('input', e => { if (e.target.name === 'service') { S.service = e.target.value; $('[data-champ-adresse]').hidden = S.service !== 'livraison'; } if (e.target.name === 'paie') { S.paie = e.target.value; $('[data-paie] .mini').hidden = S.paie !== 'lien'; } if (e.target.name === 'jour') peindreQuand(); if (e.target.name === 'nom') { memoire.ecrire('nom', e.target.value); $('[data-alerte]').hidden = true; } peindreTicket(); });
const tactile = () => matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/i.test(navigator.userAgent);
cmd.onsubmit = e => {
  e.preventDefault(); peindreQuand(); const f = cmd.elements, al = $('[data-alerte]'), m = !f.nom.value.trim() ? ['nom', 'manque_nom'] : S.service === 'livraison' && !f.adresse.value.trim() ? ['adresse', 'manque_adr'] : null; al.hidden = !m; if (m) { al.textContent = T(m[1]); f[m[0]].focus(); return; }
  const txt = message(); memoire.ecrire('derniere', boite); if (tactile()) { envoye = true; peindreEnvoye(txt); peindreBoite(); envoyerSms(txt); } else qr(txt, () => { envoye = true; peindreEnvoye(txt); peindreBoite(); });
};
function peindreEnvoye(txt) { const z = $('[data-envoye]'); z.innerHTML = `<h3>${T('env_t')}</h3><p>${T('env_p')}</p><p class="deux"><a class="btn plein" href="${esc(sms(txt))}">${T('env_re')}</a>${REGLAGES.whatsapp ? `<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${LIEU.tel.slice(1)}?text=${encodeURIComponent(txt)}">WhatsApp</a>` : ''}<a class="btn" href="${LIENS.tel}">${$S('tel')}${LIEU.telAffiche}</a></p><p class="deux"><button class="lien" data-modifier>${T('env_mod')}</button><button class="lien" data-vider>${T('env_vider')}</button></p>`; }
$('[data-envoye]').onclick = e => { if (e.target.closest('[data-modifier]')) { envoye = false; peindreBoite(); } if (e.target.closest('[data-vider]')) { boite = []; envoye = false; memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); panier.close(); } };
$('[data-copier-ticket]').onclick = async e => { const b = e.currentTarget; b.textContent = await copier(message()) ? T('copie') : T('b_cticket'); setTimeout(() => b.textContent = T('b_cticket'), 2000); };
/* sur ordinateur, un QR code ouvre le SMS déjà écrit sur le téléphone */
function qr(txt, fait) {
  const d = $('[data-dqr]'); qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8']; const q = qrcode(0, 'L'); q.addData(`SMSTO:${LIEU.tel}:${txt}`); q.make(); const n = q.getModuleCount(); let p = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) p += `M${x} ${y}h1v1h-1z`;
  d.innerHTML = `<button class="x" data-x aria-label="${T('fermer')}">${$S('croix')}</button><h2 id="qr-t">${T('qr_t')}</h2><p>${T('qr_p')}</p><svg class="code" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="QR code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}H-3z"/><path fill="#17191A" d="${p}"/></svg><p class="deux"><a class="btn" href="${esc(sms(txt))}">${T('qr_ouvrir')}</a><button class="btn" data-cop>${T('b_cticket')}</button><a class="btn" href="${LIENS.tel}">${LIEU.telAffiche}</a></p>`;
  d.showModal(); d.onclose = fait || null; $('[data-cop]', d).onclick = async e => { const b = e.currentTarget; if (await copier(txt)) b.textContent = T('copie'); };
}

/* ---------- panier : volet à droite sur ordinateur, feuille sur téléphone ---------- */
const panier = $('[data-panier]');
function ouvrirPanier() { peindreQuand(); if (!panier.open) panier.showModal(); panier.scrollTop = 0; }
$('[data-ouvrir-panier]').onclick = () => !enTrio() ? ouvrirPanier() : trio.every(Boolean) ? ajouterTrio() : $('[data-trio]').scrollIntoView({ block: 'center', behavior: calme() ? 'instant' : 'smooth' }); $('[data-fermer-panier]').onclick = () => panier.close(); panier.addEventListener('click', e => { if (e.target === panier) panier.close(); });

/* comme la dernière fois */
const derniere = () => (memoire.lire('derniere') || []).filter(x => x?.ids?.every(P));
function peindreRefaire() { const d = derniere(), b = $('[data-refaire]'); b.hidden = !d.length || nb() > 0; if (!b.hidden) b.innerHTML = `${$S('boite')}<span><b>${tr(['Comme la dernière fois ?', 'Same as last time?', 'Wie beim letzten Mal?', 'Como da última vez?'])}</b> ${d.map(x => `${x.q} ${x.k === 'trois' ? T('m_trois').toLowerCase() : P(x.ids[0]).nom}`).join(', ')}</span>`; }
$('[data-refaire]').onclick = () => { boite = derniere(); memoire.ecrire('boite', boite); peindreBoite(); peindrePlanches(); ouvrirPanier(); };

/* ---------- réserver ---------- */
const resa = $('[data-resa]'), R = { p: 2, j: null, h: null };
function peindreResa() {
  const J = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].filter(n => creneaux(n, 30, 60, 30).length); if (!J.includes(R.j)) { R.j = J[0]; R.h = null; } const H = creneaux(R.j, 30, 60, 30); if (!H.includes(R.h)) R.h = H.find(m => m >= 1170) ?? H.at(-1);
  const nom = resa.elements.nom?.value ?? memoire.lire('nom') ?? '', sel = (n, L, v, lab) => `<select name="${n}" aria-label="${lab}">${L.map(([a, b]) => `<option value="${a}" ${a === v ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  const bas1 = s => LANGUE === 'de' ? s : s.charAt(0).toLowerCase() + s.slice(1);
  $('[data-phrase]').innerHTML = tr(TX.resa_ph)(sel('p', [...Array(12)].map((_, i) => [i + 1, POLI[LANGUE](i + 1)]), R.p, T('c_t')), sel('j', J.map(n => [n, bas1(nomDate(n))]), R.j, T('l_jour')), sel('h', H.map(m => [m, heureL(m)]), R.h, T('l_heure')), `<input name="nom" autocomplete="name" aria-label="${T('l_nom')}" value="${esc(nom)}" placeholder="${T('l_nom')}">`); peindrePlan();
}
resa.addEventListener('input', e => { const { name, value } = e.target; if (name === 'nom') { $('[data-alerte-resa]').hidden = true; peindrePlan(); return; } R[name] = +value; if (name !== 'j') peindrePlan(); if (name === 'j') { peindreResa(); $('[name=j]', resa).focus(); } });
resa.onsubmit = e => {
  e.preventDefault(); const n = resa.elements.nom.value.trim(), al = $('[data-alerte-resa]'); al.hidden = !!n; if (!n) { al.textContent = T('manque_nom_r'); resa.elements.nom.focus(); return; }
  const txt = `Bonjour Al Taglio, je voudrais réserver une table pour ${POLI.fr(R.p)}, ${quandFr(R.j, R.h)}, au nom de ${n}. Merci de me confirmer.${LANGUE !== 'fr' ? '\nLangue du client : ' + { en: 'anglais', de: 'allemand', pt: 'portugais' }[LANGUE] : ''}`.replaceAll(NB, ' '); tactile() ? envoyerSms(txt) : qr(txt);
};

/* ---------- état, langue, démarrage ---------- */
function peindreEtat() {
  const h = horloge(), e = etat(h), p = phraseEtat(e), s = p.titre + (e.ouvert ? ' ' : ', ') + p.suite, prem = creneaux(0, 5, 15, REGLAGES.preparation)[0]; $('[data-statut]').textContent = innerWidth < 1200 ? p.titre : s; $('[data-m-etat]').textContent = s; $('.statut').setAttribute('aria-label', s); $('.statut').classList.toggle('ferme', !e.ouvert);
  $('[data-accueil]').textContent = e.ouvert ? `${s}.${prem ? ' ' + { fr: `Retrait possible dès ${heureL(prem)}.`, en: `Pick up from ${heureL(prem)}.`, de: `Abholung ab ${heureL(prem)}.`, pt: `Levantamento a partir das ${heureL(prem)}.` }[LANGUE] : ''}` : `${s}. ${{ fr: 'Préparez votre commande, elle attendra l’ouverture.', en: 'Build your order now, for when we open.', de: 'Stellen Sie Ihre Bestellung schon jetzt für später zusammen.', pt: 'Prepare já a encomenda para quando abrirmos.' }[LANGUE]}`;
  const auj = e.veille ? (h.js + 6) % 7 : h.js; $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(j => `<tr${j === auj ? ' class="auj"' : ''}><th scope="row">${nomJour(j)}</th><td>${HORAIRES[j].map(x => `<span>${plage(x)}</span>`).join('')}</td></tr>`).join(''); const f = avisFerie(); $('[data-ferie]').hidden = !f; $('[data-ferie]').textContent = f;
}
function langue(l) { LANGUE = l; document.documentElement.lang = l; memoire.ecrire('langue', l); $('[data-langue]').value = l; $$('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); peindreOutils(); peindreChoix(); peindreQuand(); peindreEtat(); peindreResa(); if (mode === 'trois') peindreTrio(); peindrePlanches(); peindreBoite(); majUne(); peindreTablee(); peindreHeure(); if (envoye) peindreEnvoye(message()); }
$('[data-langue]').onchange = e => langue(e.target.value);
$('[data-copier]').onclick = async e => { const s = $('span', e.currentTarget), ok = await copier('Al Taglio, 28 rue des Bains, L-1212 Luxembourg'); s.textContent = ok ? T('copie') : '28 rue des Bains'; setTimeout(() => s.textContent = T('b_copier'), 2000); };
cmd.elements.nom.value = memoire.lire('nom') || ''; ici = 0;
langue(LANGUES.includes(memoire.lire('langue')) ? memoire.lire('langue') : !APERCU && LANGUES.find(l => navigator.language?.startsWith(l)) || 'fr');
mesurer();
setInterval(() => { peindreEtat(); if (HS.m == null) peindreHeure(); if (!cmd.contains(document.activeElement)) { peindreQuand(); peindreTicket(); } }, 30000);
